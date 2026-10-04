import "server-only";
import { requireAdmin } from "@/lib/admin";
import type {
  AdminBook,
  AdminDealer,
  AdminDealerOption,
  AdminGalleryItem,
  AdminJob,
  AdminLead,
  AdminLeadKind,
  AdminOverview,
  AdminPerson,
  AdminStyle,
} from "@/lib/admin-types";
import { repBookOptions } from "@/lib/rep/data";
import { TERRITORY_TZ, hoursAgo } from "@/lib/rep/format";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

// Data access for the site admin. Every function confirms the caller is an
// administrator before it touches the database, then hands the screen plain
// view models. Row-level security enforces the same rule a second time.

type Row = Record<string, unknown>;

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function optional(value: unknown) {
  return text(value) || null;
}

function one<T>(value: T | T[] | null | undefined): T | null {
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
}

function stamp(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return { ago: "", full: "", hours: Infinity };
  const hours = Math.max(0, (Date.now() - date.getTime()) / 3_600_000);
  const full = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: TERRITORY_TZ,
  }).format(date);
  return { ago: hoursAgo(hours), full: `${full} ET`, hours };
}

const LEAD_KINDS: AdminLeadKind[] = ["homeowner", "dealer_inquiry", "contact"];

export async function listAdminLeads(): Promise<{
  leads: AdminLead[];
  dealers: AdminDealerOption[];
}> {
  await requireAdmin();
  const supabase = await createClient();
  const [{ data: leads }, { data: dealers }] = await Promise.all([
    supabase
      .from("leads")
      .select("*, dealers(name), visualizer_sessions(share_id, source_url, outputs)")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase.from("dealers").select("id, name").order("name"),
  ]);

  return {
    leads: ((leads ?? []) as Row[]).map((row) => {
      const when = stamp(text(row.created_at));
      const dealer = one(row.dealers as { name?: string } | { name?: string }[] | null);
      const session = one(
        row.visualizer_sessions as
          | { share_id?: string; source_url?: string | null; outputs?: { url?: string }[] | null }
          | null,
      );
      const kind = LEAD_KINDS.find((item) => item === row.type) ?? "contact";
      return {
        id: text(row.id),
        kind,
        name: [text(row.first_name), text(row.last_name)].filter(Boolean).join(" ") || "No name given",
        email: optional(row.email),
        phone: optional(row.phone),
        place:
          [text(row.city), text(row.state)].filter(Boolean).join(", ") ||
          (text(row.zip) ? `ZIP ${text(row.zip)}` : ""),
        company: optional(row.company),
        message: optional(row.message),
        received: when.ago,
        receivedAt: when.full,
        recent: when.hours <= 24 * 7,
        dealerId: optional(row.dealer_id),
        dealerName: optional(dealer?.name),
        design: session?.share_id
          ? {
              shareId: session.share_id,
              preview: session.outputs?.[0]?.url || session.source_url || null,
            }
          : null,
      };
    }),
    dealers: ((dealers ?? []) as Row[]).map((row) => ({ id: text(row.id), name: text(row.name) })),
  };
}

export async function listAdminDealers(): Promise<AdminDealer[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from("dealers").select("*").order("state").order("name");
  return ((data ?? []) as Row[]).map((row) => ({
    id: text(row.id),
    name: text(row.name),
    city: text(row.city),
    state: text(row.state),
    region: optional(row.region),
    email: optional(row.email),
    phone: optional(row.phone),
    zipPrefixes: Array.isArray(row.zip_prefixes) ? row.zip_prefixes.map(String) : [],
    active: Boolean(row.active),
  }));
}

export async function listAdminStyles(): Promise<AdminStyle[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from("styles").select("*").order("sort_order");
  return ((data ?? []) as Row[]).map((row) => ({
    id: text(row.id),
    name: text(row.name),
    series: optional(row.series),
    description: text(row.description),
    finish: text(row.finish),
    overlay: text(row.overlay),
    heroImage: optional(row.hero_image),
    doorImage: optional(row.door_image),
    featured: Boolean(row.featured),
    published: Boolean(row.published),
  }));
}

export async function listAdminGallery(): Promise<AdminGalleryItem[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from("gallery_items").select("*").order("sort_order").limit(80);
  return ((data ?? []) as Row[]).map((row) => ({
    id: text(row.id),
    title: text(row.title),
    image: text(row.image),
    roomType: text(row.room_type) || "kitchen",
    caption: optional(row.caption),
    published: Boolean(row.published),
    sortOrder: Number(row.sort_order) || 0,
  }));
}

type JobOutput = { url?: string; failed?: boolean; error?: string; styleName?: string };

export async function listAdminJobs(): Promise<AdminJob[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("visualizer_sessions")
    .select("share_id, status, created_at, selected_style_ids, outputs, source_url")
    .order("created_at", { ascending: false })
    .limit(50);

  return ((data ?? []) as Row[]).map((row) => {
    const outputs = (Array.isArray(row.outputs) ? row.outputs : []) as JobOutput[];
    const status = text(row.status) || "unknown";
    const when = stamp(text(row.created_at));
    const errors = outputs
      .filter((item) => item.error)
      .map((item) => ({ style: item.styleName ?? "Render", message: String(item.error) }));
    const failed = status === "failed" || outputs.some((item) => item.failed);
    return {
      shareId: text(row.share_id),
      status,
      state: failed ? "failed" : status === "ready" ? "ready" : "working",
      created: when.ago,
      createdAt: when.full,
      styles: Array.isArray(row.selected_style_ids) ? row.selected_style_ids.map(String) : [],
      renders: outputs.filter((item) => item.url && !item.failed).length,
      preview: outputs.find((item) => item.url)?.url || optional(row.source_url),
      errors,
    };
  });
}

// --- Portal access ----------------------------------------------------------
// Accounts live in Supabase Auth, and a person's role lives in app_metadata,
// which only the service role can read in bulk or write. That key never leaves
// the server and is only reached after the administrator check.

export function accessReady() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export async function listAdminPeople(): Promise<{
  people: AdminPerson[];
  books: AdminBook[];
  ready: boolean;
}> {
  await requireAdmin();
  const books = repBookOptions();
  if (!accessReady()) return { people: [], books, ready: false };

  const service = createServiceClient();
  const [{ data: listed, error }, { data: admins }] = await Promise.all([
    service.auth.admin.listUsers({ page: 1, perPage: 500 }),
    service.from("admins").select("user_id"),
  ]);
  if (error) return { people: [], books, ready: false };
  const siteAdmins = new Set(((admins ?? []) as Row[]).map((row) => text(row.user_id)));

  const people = listed.users.map((user): AdminPerson => {
    const app = (user.app_metadata ?? {}) as Row;
    const role = app.jsi_role === "rep" || app.jsi_role === "manager" ? app.jsi_role : null;
    const repId = role === "rep" ? optional(app.jsi_rep_id) : null;
    const seen = user.last_sign_in_at ? stamp(user.last_sign_in_at) : null;
    return {
      id: user.id,
      email: user.email ?? "",
      name: optional(app.full_name),
      access: role ?? (siteAdmins.has(user.id) ? "site-admin" : "none"),
      repId,
      territory: books.find((book) => book.repId === repId)?.territory ?? null,
      invited: !user.last_sign_in_at,
      lastSignIn: seen ? seen.ago : null,
    };
  });

  const order = { none: 0, rep: 1, manager: 2, "site-admin": 3 };
  people.sort(
    (a, b) =>
      Number(b.invited) - Number(a.invited) ||
      order[a.access] - order[b.access] ||
      a.email.localeCompare(b.email),
  );
  return { people, books, ready: true };
}

export async function getAdminOverview(): Promise<AdminOverview> {
  const [{ leads }, { people, ready }, dealers, jobs, styles] = await Promise.all([
    listAdminLeads(),
    listAdminPeople(),
    listAdminDealers(),
    listAdminJobs(),
    listAdminStyles(),
  ]);
  return {
    leads: {
      total: leads.length,
      unassigned: leads.filter((lead) => !lead.dealerId).length,
      thisWeek: leads.filter((lead) => lead.recent).length,
    },
    people: {
      withAccess: people.filter((person) => person.access !== "none").length,
      invited: people.filter((person) => person.access !== "none" && person.invited).length,
      waiting: people.filter((person) => person.access === "none").length,
    },
    dealers: { total: dealers.length, live: dealers.filter((dealer) => dealer.active).length },
    renders: { total: jobs.length, failed: jobs.filter((job) => job.state === "failed").length },
    styles: { total: styles.length, published: styles.filter((style) => style.published).length },
    accessReady: ready,
  };
}
