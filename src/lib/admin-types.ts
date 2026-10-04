// Shapes the site admin renders. The data layer maps database rows into
// these, so a screen only ever receives the fields it shows.

export type ActionResult = { ok: boolean; message?: string };

export type AdminBook = { repId: string; territory: string };

export type AdminPerson = {
  id: string;
  email: string;
  name: string | null;
  /** What opens the portal for them. Site admins get manager access from the admins table. */
  access: "rep" | "manager" | "site-admin" | "none";
  repId: string | null;
  territory: string | null;
  /** Added but has never signed in, so no password has been set yet. */
  invited: boolean;
  lastSignIn: string | null;
};

export type AdminOverview = {
  leads: { total: number; unassigned: number; thisWeek: number };
  people: { withAccess: number; invited: number; waiting: number };
  dealers: { total: number; live: number };
  renders: { total: number; failed: number };
  styles: { total: number; published: number };
  /** False when the server has no service role key, so people can't be listed or added. */
  accessReady: boolean;
};

export type AdminLeadKind = "homeowner" | "dealer_inquiry" | "contact";

export type AdminLead = {
  id: string;
  kind: AdminLeadKind;
  name: string;
  email: string | null;
  phone: string | null;
  place: string;
  company: string | null;
  message: string | null;
  /** "2h ago" and the full timestamp, both rendered on the server. */
  received: string;
  receivedAt: string;
  recent: boolean;
  dealerId: string | null;
  dealerName: string | null;
  design: { shareId: string; preview: string | null } | null;
};

export type AdminDealerOption = { id: string; name: string };

export type AdminDealer = {
  id: string;
  name: string;
  city: string;
  state: string;
  region: string | null;
  email: string | null;
  phone: string | null;
  zipPrefixes: string[];
  active: boolean;
};

export type AdminStyle = {
  id: string;
  name: string;
  series: string | null;
  description: string;
  finish: string;
  overlay: string;
  heroImage: string | null;
  doorImage: string | null;
  featured: boolean;
  published: boolean;
};

export type AdminGalleryItem = {
  id: string;
  title: string;
  image: string;
  roomType: string;
  caption: string | null;
  published: boolean;
  sortOrder: number;
};

export type AdminJob = {
  shareId: string;
  status: string;
  state: "ready" | "failed" | "working";
  created: string;
  createdAt: string;
  styles: string[];
  renders: number;
  preview: string | null;
  errors: { style: string; message: string }[];
};
