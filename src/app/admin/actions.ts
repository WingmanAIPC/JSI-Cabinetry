"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

async function adminClient() {
  await requireAdmin();
  return createClient();
}

function prefixes(value: FormDataEntryValue | null) {
  return String(value || "")
    .split(/[,\s]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function assignLeadDealer(formData: FormData) {
  const supabase = await adminClient();
  const id = String(formData.get("id"));
  const dealerId = String(formData.get("dealerId") || "") || null;
  await supabase.from("leads").update({ dealer_id: dealerId }).eq("id", id);
  revalidatePath("/admin");
}

export async function deleteLead(formData: FormData) {
  const supabase = await adminClient();
  await supabase.from("leads").delete().eq("id", String(formData.get("id")));
  revalidatePath("/admin");
}

export async function saveDealer(formData: FormData) {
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
  if (!payload.name || !payload.city || !payload.state) return;
  if (id) {
    await supabase.from("dealers").update(payload).eq("id", id);
  } else {
    await supabase.from("dealers").insert(payload);
  }
  revalidatePath("/admin/dealers");
  revalidatePath("/find-a-dealer");
}

export async function deleteDealer(formData: FormData) {
  const supabase = await adminClient();
  await supabase.from("dealers").delete().eq("id", String(formData.get("id")));
  revalidatePath("/admin/dealers");
}

export async function saveStyle(formData: FormData) {
  const supabase = await adminClient();
  const id = String(formData.get("id"));
  await supabase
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
}

export async function saveGalleryItem(formData: FormData) {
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
  if (!payload.title || !payload.image) return;
  if (id) {
    await supabase.from("gallery_items").update(payload).eq("id", id);
  } else {
    await supabase.from("gallery_items").insert(payload);
  }
  revalidatePath("/admin/gallery");
  revalidatePath("/inspiration");
}

export async function deleteGalleryItem(formData: FormData) {
  const supabase = await adminClient();
  await supabase.from("gallery_items").delete().eq("id", String(formData.get("id")));
  revalidatePath("/admin/gallery");
  revalidatePath("/inspiration");
}

export async function deleteVisualizerJob(formData: FormData) {
  const supabase = await adminClient();
  await supabase
    .from("visualizer_sessions")
    .delete()
    .eq("share_id", String(formData.get("shareId")));
  revalidatePath("/admin/jobs");
}
