// Shapes the rep dashboard renders. These are the data-transfer objects the
// data layer returns: only what a screen needs, nothing internal.

export type Tone = "good" | "warn" | "critical" | "info" | "neutral";

export type Tier = "Platinum" | "Gold" | "Silver" | "New";
export type Health = "Strong" | "Steady" | "At risk";
export type Credit = "Good" | "Watch" | "Hold";

export type Display = {
  styleSlug: string;
  styleName: string;
  installed: number;
  condition: "Current" | "Dated" | "Damaged";
};

export type AccountSummary = {
  id: string;
  name: string;
  city: string;
  state: string;
  tier: Tier;
  health: Health;
  credit: Credit;
  repName: string;
  territory: string;
  ytdSales: number;
  priorYtdSales: number;
  changePct: number;
  openQuoteValue: number;
  openOrders: number;
  openClaims: number;
  lastVisitDays: number | null;
  contactName: string;
  contactPhone: string;
};

export type QuoteStage = "Draft" | "Sent" | "Revising" | "Verbal yes" | "Won" | "Lost";

export type Quote = {
  id: string;
  accountId: string;
  accountName: string;
  project: string;
  customer: "Homeowner" | "Builder" | "Multi-unit" | "Remodeler";
  styleSlug: string;
  styleName: string;
  value: number;
  stage: QuoteStage;
  cabinets: number;
  createdAt: string;
  expiresAt: string;
  expiresInDays: number;
  nextStep: string;
};

export type OrderStatus =
  | "Processing"
  | "Picking"
  | "Shipped"
  | "Delivered"
  | "Backorder"
  | "Credit hold";

export type Order = {
  id: string;
  accountId: string;
  accountName: string;
  po: string;
  project: string;
  styleSlug: string;
  styleName: string;
  value: number;
  pieces: number;
  build: "Assembled" | "RTA";
  status: OrderStatus;
  warehouse: string;
  placedAt: string;
  eta: string;
  carrier: string;
  issue: string | null;
};

export type ClaimStatus = "New" | "Parts ordered" | "In transit" | "Resolved";

export type Claim = {
  id: string;
  accountId: string;
  accountName: string;
  orderId: string;
  kind: "Freight damage" | "Missing part" | "Finish defect" | "Warranty";
  item: string;
  status: ClaimStatus;
  openedAt: string;
  ageDays: number;
  photos: number;
  note: string;
};

export type LeadStatus = "New" | "Routed" | "Contacted" | "Quoted";

export type Lead = {
  id: string;
  name: string;
  place: string;
  zip: string;
  source: "Visualizer" | "Find a dealer" | "Contact form";
  styleName: string | null;
  styleSlug: string | null;
  receivedAt: string;
  ageHours: number;
  status: LeadStatus;
  accountId: string | null;
  accountName: string | null;
  note: string;
  /** True when the row came from the live site database rather than sample data. */
  live: boolean;
};

export type Stop = {
  id: string;
  accountId: string;
  accountName: string;
  place: string;
  time: string;
  minutes: number;
  kind: "Showroom visit" | "Line training" | "Display install" | "Jobsite" | "Prospect call";
  purpose: string;
  done: boolean;
  /** True while the stop's time slot is in progress. */
  live: boolean;
  phone: string;
  repName: string;
};

export type Visit = {
  id: string;
  at: string;
  daysAgo: number;
  kind: Stop["kind"];
  summary: string;
  by: string;
};

export type Alert = {
  id: string;
  tone: Tone;
  title: string;
  detail: string;
  href: string;
  /** Whose book the item sits in. Shown to managers only. */
  repName: string;
};

export type BriefPoint = { tone: Tone; text: string };

export type AccountDetail = AccountSummary & {
  zip: string;
  since: number;
  software: string;
  contactRole: string;
  contactEmail: string;
  notes: string;
  displays: Display[];
  quotes: Quote[];
  orders: Order[];
  claims: Claim[];
  visits: Visit[];
  brief: BriefPoint[];
};

export type WeekPoint = { label: string; value: number; current: boolean };

export type Overview = {
  scopeLabel: string;
  dateLabel: string;
  greeting: string;
  ytd: { sales: number; plan: number; pct: number; pacePct: number; aheadPts: number };
  month: { sales: number; quota: number; pct: number };
  kpis: {
    pipelineValue: number;
    pipelineCount: number;
    ordersInFlight: number;
    ordersBlocked: number;
    openClaims: number;
    oldestClaimDays: number;
    newLeads: number;
  };
  dealers: number;
  stops: Stop[];
  alerts: Alert[];
  weeks: WeekPoint[];
  mix: { series: string; pct: number; value: number }[];
};

export type StockRow = {
  collection: string;
  series: string;
  byWarehouse: { warehouse: string; status: "In stock" | "Low" | "Backorder"; shipDays: string }[];
};

export type ToolkitStyle = {
  slug: string;
  name: string;
  series: string;
  finish: string;
  doorStyle: string;
  room: string;
};

export type Toolkit = {
  styles: ToolkitStyle[];
  stock: StockRow[];
  priceIndex: { series: string; lowPerFoot: number; highPerFoot: number; build: string[] }[];
  accounts: { id: string; name: string }[];
};

// One row of the manager's team view: a rep's book rolled up to the handful
// of figures a sales manager scans first.
export type TeamRep = {
  id: string;
  name: string;
  territory: string;
  states: string;
  dealers: number;
  ytdSales: number;
  plan: number;
  pct: number;
  aheadPts: number;
  pipelineValue: number;
  pipelineCount: number;
  stopsDone: number;
  stopsTotal: number;
  flags: { label: string; tone: Tone }[];
};

export type Team = {
  reps: TeamRep[];
  pacePct: number;
  ahead: number;
  behind: number;
};

// What the welcome tour needs to describe the viewer's own book.
export type TourFacts = {
  role: "rep" | "manager";
  firstName: string | null;
  territory: string;
  dealers: number;
  reps: number;
  stop: { name: string; time: string; kind: string; state: "next" | "now" | "done" } | null;
  stopsTotal: number;
  alert: { title: string; detail: string; tone: Tone } | null;
  alerts: number;
  pipelineValue: number;
  pipelineCount: number;
  ordersInFlight: number;
  ordersBlocked: number;
  team: { name: string; territory: string; pct: number; aheadPts: number }[];
};
