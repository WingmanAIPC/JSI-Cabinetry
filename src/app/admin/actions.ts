"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { accessReady } from "@/lib/admin-data";
import type { ActionResult } from "@/lib/admin-types";
import { repBookOptions } from "@/lib/rep/data";
import { audit, fingerprint } from "@/lib/security/audit";
import { rateLimit } from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

// Each action re-checks that the caller is an administrator, then reports
// whether the write landed so the screen can say so. The database's own
// message stays in the server log.

async function adminClient() {
  await requireAdmin();
  return createClient();
}

function done(error: { code?: string } | null): ActionResult {
  if (error) console.error("admin write failed:", error.code ?? "unknown");
  return { ok: !error };
}

function prefixes(value: FormDataEntryValue | null) {
  return String(value || "")
    .split(/[,\s]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function assignLeadDealer(formData: FormData): Promise<ActionResult> {
  const supabase = await adminClient();
  const id = String(formData.get("id"));
  const dealerId = String(formData.get("dealerId") || "") || null;
  const { error } = await supabase.from("leads").update({ dealer_id: dealerId }).eq("id", id);
  revalidatePath("/admin", "layout");
  return done(error);
}

export async function deleteLead(formData: FormData): Promise<ActionResult> {
  const supabase = await adminClient();
  const { error } = await supabase.from("leads").delete().eq("id", String(formData.get("id")));
  revalidatePath("/admin", "layout");
  return done(error);
}

export async function saveDealer(formData: FormData): Promise<ActionResult> {
  const supabase = await adminClient();
  const id = String(formData.get("id") || "");
  const payload = {
    name: String(formData.get("name") || "").trim(),
    city: String(formData.get("city") || "").trim(),
    state: String(formData.get("state") || "").trim(),
    region: String(formData.get("region") || "").trim() || null,
    email: String(formData.get("email") || "").trim() || null,
    phone: String(formData.get("phone") || "").trim() || null,
    zip_prefixes: prefixes(formData.get("zipPrefixes")),
    active: formData.get("active") === "on",
  };
  if (!payload.name || !payload.city || !payload.state) return { ok: false };
  const { error } = id
    ? await supabase.from("dealers").update(payload).eq("id", id)
    : await supabase.from("dealers").insert(payload);
  revalidatePath("/admin/dealers");
  revalidatePath("/find-a-dealer");
  return done(error);
}

export async function deleteDealer(formData: FormData): Promise<ActionResult> {
  const supabase = await adminClient();
  const { error } = await supabase.from("dealers").delete().eq("id", String(formData.get("id")));
  revalidatePath("/admin/dealers");
  revalidatePath("/find-a-dealer");
  return done(error);
}

export async function saveStyle(formData: FormData): Promise<ActionResult> {
  const supabase = await adminClient();
  const id = String(formData.get("id"));
  const { error } = await supabase
    .from("styles")
    .update({
      name: String(formData.get("name") || "").trim(),
      description: String(formData.get("description") || "").trim(),
      finish: String(formData.get("finish") || "").trim(),
      overlay: String(formData.get("overlay") || "").trim(),
      hero_image: String(formData.get("heroImage") || "").trim() || null,
      door_image: String(formData.get("doorImage") || "").trim() || null,
      featured: formData.get("featured") === "on",
      published: formData.get("published") === "on",
    })
    .eq("id", id);
  revalidatePath("/admin/catalog");
  revalidatePath("/collections");
  return done(error);
}

export async function saveGalleryItem(formData: FormData): Promise<ActionResult> {
  const supabase = await adminClient();
  const id = String(formData.get("id") || "");
  const payload = {
    title: String(formData.get("title") || "").trim(),
    image: String(formData.get("image") || "").trim(),
    room_type: String(formData.get("roomType") || "kitchen"),
    caption: String(formData.get("caption") || "").trim() || null,
    published: formData.get("published") === "on",
    sort_order: Number(formData.get("sortOrder") || 0),
  };
  if (!payload.title || !payload.image) return { ok: false };
  const { error } = id
    ? await supabase.from("gallery_items").update(payload).eq("id", id)
    : await supabase.from("gallery_items").insert(payload);
  revalidatePath("/admin/gallery");
  revalidatePath("/inspiration");
  return done(error);
}

export async function deleteGalleryItem(formData: FormData): Promise<ActionResult> {
  const supabase = await adminClient();
  const { error } = await supabase
    .from("gallery_items")
    .delete()
    .eq("id", String(formData.get("id")));
  revalidatePath("/admin/gallery");
  revalidatePath("/inspiration");
  return done(error);
}

export async function deleteVisualizerJob(formData: FormData): Promise<ActionResult> {
  const supabase = await adminClient();
  const { error } = await supabase
    .from("visualizer_sessions")
    .delete()
    .eq("share_id", String(formData.get("shareId")));
  revalidatePath("/admin/jobs");
  return done(error);
}

// --- Portal access ----------------------------------------------------------
// Giving someone access creates (or updates) their Supabase Auth account and
// writes their role into app_metadata with the service role. No password is
// set here: the person proves they own the address with an emailed code the
// first time they sign in, then chooses their own.

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}$/;

async function accessAdmin() {
  await requireAdmin();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.id ?? "unknown";
}

async function findUserByEmail(service: ReturnType<typeof createServiceClient>, email: string) {
  for (let page = 1; page <= 10; page += 1) {
    const { data, error } = await service.auth.admin.listUsers({ page, perPage: 200 });
    if (error) return null;
    const match = data.users.find((user) => user.email?.toLowerCase() === email);
    if (match) return match;
    if (data.users.length < 200) return null;
  }
  return null;
}

export async function grantPortalAccess(formData: FormData): Promise<ActionResult> {
  const admin = await accessAdmin();
  if (!accessReady()) {
    return { ok: false, message: "Add the Supabase service role key to the server to manage access." };
  }
  if (!rateLimit(`admin:access:${admin}`, { limit: 30, windowMs: 60_000 }).ok) {
    return { ok: false, message: "Slow down a moment, then try again." };
  }

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const name = String(formData.get("name") ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, 60);
  const role = formData.get("role") === "manager" ? "manager" : "rep";
  const repId = String(formData.get("repId") ?? "");
  if (!EMAIL.test(email) || email.length > 254) {
    return { ok: false, message: "Enter a valid email address." };
  }
  if (role === "rep" && !repBookOptions().some((book) => book.repId === repId)) {
    return { ok: false, message: "Pick the territory this rep will work." };
  }

  const service = createServiceClient();
  const existing = await findUserByEmail(service, email);
  const metadata = {
    ...(existing?.app_metadata ?? {}),
    jsi_role: role,
    jsi_rep_id: role === "rep" ? repId : null,
    full_name: name || null,
  };
  const { error } = existing
    ? await service.auth.admin.updateUserById(existing.id, { app_metadata: metadata })
    : await service.auth.admin.createUser({ email, email_confirm: true, app_metadata: metadata });
  if (error) {
    console.error("access grant failed:", error.code ?? "unknown");
    return { ok: false, message: "That couldn't be saved. Try again." };
  }

  audit("admin.access.granted", { admin, account: fingerprint(email), role });
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function revokePortalAccess(formData: FormData): Promise<ActionResult> {
  const admin = await accessAdmin();
  if (!accessReady()) return { ok: false };
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { ok: false };

  const service = createServiceClient();
  const { data, error: lookup } = await service.auth.admin.getUserById(id);
  if (lookup || !data.user) return { ok: false };
  // Every request re-reads the role from the identity provider, so removing
  // it here closes the portal on the person's very next tap.
  const { error } = await service.auth.admin.updateUserById(id, {
    app_metadata: { ...(data.user.app_metadata ?? {}), jsi_role: null, jsi_rep_id: null },
  });
  if (error) {
    console.error("access revoke failed:", error.code ?? "unknown");
    return { ok: false };
  }

  audit("admin.access.revoked", { admin, account: fingerprint(data.user.email ?? id) });
  revalidatePath("/admin", "layout");
  return { ok: true };
}
