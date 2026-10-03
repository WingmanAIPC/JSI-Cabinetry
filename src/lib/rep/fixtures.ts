import "server-only";

// Sample book of business for the rep dashboard. Every dealer, person, phone
// number and figure here is fictional. Dates are stored as offsets from "now"
// so the demo always reads as current. This module is the stand-in for the
// rep tables; nothing outside src/lib/rep/data.ts may import it.

export type FxRep = {
  id: string;
  name: string;
  title: string;
  territoryId: string;
  /** Sales pace against plan: 1.07 means running 7% ahead. */
  pace: number;
  mix: [number, number, number];
};

export const territories = [
  { id: "ne", name: "New England", states: "MA · NH · RI · CT · VT · ME", warehouse: "Fall River, MA" },
  { id: "ma", name: "Mid-Atlantic", states: "NY · NJ · PA · DE · MD", warehouse: "Fall River, MA" },
];

export const reps: FxRep[] = [
  {
    id: "rep-ne",
    name: "Jordan Avery",
    title: "Territory Sales Manager",
    territoryId: "ne",
    pace: 1.07,
    mix: [0.58, 0.33, 0.09],
  },
  {
    id: "rep-ma",
    name: "Priya Raman",
    title: "Territory Sales Manager",
    territoryId: "ma",
    pace: 0.94,
    mix: [0.64, 0.27, 0.09],
  },
];

export type FxAccount = {
  id: string;
  repId: string;
  name: string;
  city: string;
  state: string;
  zip: string;
  tier: "Platinum" | "Gold" | "Silver" | "New";
  since: number;
  /** Annualised purchases this year and last; year-to-date figures derive from these. */
  run: number;
  priorRun: number;
  credit: "Good" | "Watch" | "Hold";
  lastVisitDays: number | null;
  software: string;
  contact: [name: string, role: string, phone: string, email: string];
  displays: [slug: string, installed: number, condition: "Current" | "Dated" | "Damaged"][];
  notes: string;
};

export const accounts: FxAccount[] = [
  {
    id: "harborview",
    repId: "rep-ne",
    name: "Harborview Kitchen & Bath",
    city: "Portsmouth",
    state: "NH",
    zip: "03801",
    tier: "Platinum",
    since: 2016,
    run: 1_180_000,
    priorRun: 1_020_000,
    credit: "Good",
    lastVisitDays: 9,
    software: "2020 Design",
    contact: ["Dana Whitcomb", "Owner", "(603) 555-0142", "dana@harborview.example"],
    displays: [
      ["amesbury-ivory", 2025, "Current"],
      ["dover-white", 2021, "Current"],
      ["essex-castle", 2019, "Dated"],
    ],
    notes:
      "Two designers on staff. Leans Premier for coastal remodels; wants an Amesbury Mist vignette before spring.",
  },
  {
    id: "millstone",
    repId: "rep-ne",
    name: "Millstone Design Center",
    city: "Worcester",
    state: "MA",
    zip: "01608",
    tier: "Platinum",
    since: 2014,
    run: 1_420_000,
    priorRun: 1_390_000,
    credit: "Good",
    lastVisitDays: 4,
    software: "2020 Design",
    contact: ["Luis Ferreira", "General Manager", "(508) 555-0118", "luis@millstone.example"],
    displays: [
      ["dover-white", 2023, "Current"],
      ["upton-brown", 2022, "Current"],
      ["dover-navy", 2024, "Current"],
      ["yarmouth-raised", 2018, "Dated"],
    ],
    notes:
      "Largest builder book in the territory. Runs multi-unit jobs through Ironbridge's yard for staging.",
  },
  {
    id: "saltmarsh",
    repId: "rep-ne",
    name: "Saltmarsh Cabinet Co.",
    city: "Newburyport",
    state: "MA",
    zip: "01950",
    tier: "Gold",
    since: 2019,
    run: 610_000,
    priorRun: 505_000,
    credit: "Good",
    lastVisitDays: 16,
    software: "ProKitchen",
    contact: ["Erin Castellano", "Lead Designer", "(978) 555-0167", "erin@saltmarsh.example"],
    displays: [
      ["essex-white", 2022, "Current"],
      ["dover-sage", 2024, "Current"],
    ],
    notes: "Growing fast on Accent islands. Asks for sample doors on nearly every quote.",
  },
  {
    id: "quarryhill",
    repId: "rep-ne",
    name: "Quarry Hill Kitchens",
    city: "Quincy",
    state: "MA",
    zip: "02169",
    tier: "Gold",
    since: 2017,
    run: 540_000,
    priorRun: 590_000,
    credit: "Watch",
    lastVisitDays: 31,
    software: "2020 Design",
    contact: ["Tom Brannigan", "Owner", "(617) 555-0193", "tom@quarryhill.example"],
    displays: [
      ["dover-truffle", 2020, "Dated"],
      ["trenton-recessed", 2021, "Current"],
    ],
    notes:
      "Down year over year after losing a designer in March. Two invoices past 45 days; accounting has it on watch.",
  },
  {
    id: "narragansett",
    repId: "rep-ne",
    name: "Narragansett Kitchen Studio",
    city: "Warwick",
    state: "RI",
    zip: "02886",
    tier: "Gold",
    since: 2018,
    run: 695_000,
    priorRun: 640_000,
    credit: "Good",
    lastVisitDays: 12,
    software: "ProKitchen",
    contact: ["Meera Sandoval", "Showroom Manager", "(401) 555-0126", "meera@narrastudio.example"],
    displays: [
      ["amesbury-white", 2023, "Current"],
      ["essex-navy", 2024, "Current"],
      ["dover-driftwood", 2022, "Current"],
    ],
    notes: "Strong on vanities. Wants line training for two new hires.",
  },
  {
    id: "ironbridge",
    repId: "rep-ne",
    name: "Ironbridge Builders Supply",
    city: "Manchester",
    state: "NH",
    zip: "03101",
    tier: "Silver",
    since: 2020,
    run: 365_000,
    priorRun: 330_000,
    credit: "Good",
    lastVisitDays: 22,
    software: "Hand quote",
    contact: ["Rick Ouellette", "Purchasing", "(603) 555-0171", "rick@ironbridge.example"],
    displays: [["dover-white", 2020, "Dated"]],
    notes: "Counter-sale yard. Buys RTA in volume for flippers; price-sensitive, quotes by hand.",
  },
  {
    id: "elmcity",
    repId: "rep-ne",
    name: "Elm City Remodeling",
    city: "New Haven",
    state: "CT",
    zip: "06510",
    tier: "Silver",
    since: 2021,
    run: 290_000,
    priorRun: 245_000,
    credit: "Good",
    lastVisitDays: 38,
    software: "KCD",
    contact: ["Andre Baptiste", "Project Lead", "(203) 555-0154", "andre@elmcity.example"],
    displays: [["essex-truffle", 2021, "Current"]],
    notes: "Design-build remodeler. Orders kitchen-at-a-time, assembled.",
  },
  {
    id: "capeside",
    repId: "rep-ne",
    name: "Capeside Interiors",
    city: "Hyannis",
    state: "MA",
    zip: "02601",
    tier: "Silver",
    since: 2019,
    run: 315_000,
    priorRun: 300_000,
    credit: "Good",
    lastVisitDays: 19,
    software: "2020 Design",
    contact: ["Holly Pruitt", "Owner", "(508) 555-0137", "holly@capeside.example"],
    displays: [
      ["amesbury-ivory-recessed", 2024, "Current"],
      ["dover-norwich", 2020, "Damaged"],
    ],
    notes: "Seasonal — second-home work peaks October through April.",
  },
  {
    id: "greenmountain",
    repId: "rep-ne",
    name: "Green Mountain Kitchens",
    city: "Burlington",
    state: "VT",
    zip: "05401",
    tier: "Gold",
    since: 2017,
    run: 480_000,
    priorRun: 455_000,
    credit: "Good",
    lastVisitDays: 47,
    software: "2020 Design",
    contact: ["Sam Thibault", "Owner", "(802) 555-0109", "sam@greenmtnkitchens.example"],
    displays: [
      ["upton-brown-recessed", 2022, "Current"],
      ["yarmouth-slab", 2021, "Current"],
    ],
    notes: "Furthest stop in the territory. Loyal to stains; ask about the Upton vanity display.",
  },
  {
    id: "cascobay",
    repId: "rep-ne",
    name: "Casco Bay Cabinetry",
    city: "Portland",
    state: "ME",
    zip: "04101",
    tier: "Silver",
    since: 2022,
    run: 255_000,
    priorRun: 180_000,
    credit: "Good",
    lastVisitDays: 26,
    software: "ProKitchen",
    contact: ["Noah Pelletier", "Designer", "(207) 555-0188", "noah@cascobay.example"],
    displays: [["essex-driftwood", 2023, "Current"]],
    notes: "Up 40% on the year. Ready for a second display.",
  },
  {
    id: "whalingcity",
    repId: "rep-ne",
    name: "Whaling City Kitchens",
    city: "New Bedford",
    state: "MA",
    zip: "02740",
    tier: "New",
    since: 2026,
    run: 85_000,
    priorRun: 0,
    credit: "Good",
    lastVisitDays: 6,
    software: "ProKitchen",
    contact: ["Carla Medeiros", "Owner", "(508) 555-0161", "carla@whalingcity.example"],
    displays: [],
    notes: "Onboarded in August. First display ships this month; needs the ProKitchen catalog loaded.",
  },
  {
    id: "pioneervalley",
    repId: "rep-ne",
    name: "Pioneer Valley Design",
    city: "Springfield",
    state: "MA",
    zip: "01103",
    tier: "Silver",
    since: 2018,
    run: 140_000,
    priorRun: 310_000,
    credit: "Hold",
    lastVisitDays: 63,
    software: "2020 Design",
    contact: ["Greg Lindahl", "Owner", "(413) 555-0115", "greg@pioneervalley.example"],
    displays: [["dover-castle", 2019, "Dated"]],
    notes: "Purchases have halved. On credit hold since last month; one order is waiting on payment.",
  },
  {
    id: "hudsonline",
    repId: "rep-ma",
    name: "Hudson Line Kitchens",
    city: "Yonkers",
    state: "NY",
    zip: "10701",
    tier: "Platinum",
    since: 2015,
    run: 1_260_000,
    priorRun: 1_310_000,
    credit: "Good",
    lastVisitDays: 7,
    software: "2020 Design",
    contact: ["Isabel Moreno", "Principal", "(914) 555-0149", "isabel@hudsonline.example"],
    displays: [
      ["amesbury-white", 2024, "Current"],
      ["dover-navy", 2023, "Current"],
    ],
    notes: "High-rise renovation specialist. Needs freight appointments for every delivery.",
  },
  {
    id: "brandywine",
    repId: "rep-ma",
    name: "Brandywine Cabinet Gallery",
    city: "Wilmington",
    state: "DE",
    zip: "19801",
    tier: "Gold",
    since: 2018,
    run: 575_000,
    priorRun: 520_000,
    credit: "Good",
    lastVisitDays: 14,
    software: "ProKitchen",
    contact: ["Walt Kessler", "Owner", "(302) 555-0177", "walt@brandywinecg.example"],
    displays: [["essex-haven", 2023, "Current"]],
    notes: "Steady remodel business. Interested in the Premier bath line.",
  },
  {
    id: "keystone",
    repId: "rep-ma",
    name: "Keystone Kitchen Supply",
    city: "Allentown",
    state: "PA",
    zip: "18101",
    tier: "Gold",
    since: 2016,
    run: 720_000,
    priorRun: 760_000,
    credit: "Watch",
    lastVisitDays: 29,
    software: "Hand quote",
    contact: ["Marge Dombrowski", "Purchasing", "(610) 555-0122", "marge@keystoneks.example"],
    displays: [["dover-white", 2019, "Dated"]],
    notes: "Builder supply. Slow-pay pattern this quarter.",
  },
  {
    id: "shoreline",
    repId: "rep-ma",
    name: "Shoreline Design Build",
    city: "Toms River",
    state: "NJ",
    zip: "08753",
    tier: "Silver",
    since: 2021,
    run: 330_000,
    priorRun: 265_000,
    credit: "Good",
    lastVisitDays: 20,
    software: "KCD",
    contact: ["Pete Russo", "Owner", "(732) 555-0164", "pete@shorelinedb.example"],
    displays: [["trenton-slab", 2022, "Current"]],
    notes: "Shore rebuilds. Prefers assembled with white-glove delivery.",
  },
  {
    id: "chesapeake",
    repId: "rep-ma",
    name: "Chesapeake Kitchens",
    city: "Annapolis",
    state: "MD",
    zip: "21401",
    tier: "Gold",
    since: 2019,
    run: 505_000,
    priorRun: 470_000,
    credit: "Good",
    lastVisitDays: 11,
    software: "2020 Design",
    contact: ["Renee Abernathy", "Lead Designer", "(410) 555-0131", "renee@chesapeakek.example"],
    displays: [
      ["amesbury-villa", 2024, "Current"],
      ["yarmouth-raised", 2020, "Dated"],
    ],
    notes: "Wants a Yarmouth refresh. Good candidate for the Amesbury Ivory launch display.",
  },
  {
    id: "libertybell",
    repId: "rep-ma",
    name: "Liberty Bell Remodeling",
    city: "Cherry Hill",
    state: "NJ",
    zip: "08002",
    tier: "Silver",
    since: 2022,
    run: 210_000,
    priorRun: 195_000,
    credit: "Good",
    lastVisitDays: 44,
    software: "ProKitchen",
    contact: ["Devon Clarke", "Project Manager", "(856) 555-0158", "devon@libertybellr.example"],
    displays: [],
    notes: "No display on the floor yet. Sells from sample doors.",
  },
];

export type FxQuote = [
  id: string,
  accountId: string,
  project: string,
  customer: "Homeowner" | "Builder" | "Multi-unit" | "Remodeler",
  styleSlug: string,
  value: number,
  stage: "Draft" | "Sent" | "Revising" | "Verbal yes" | "Won" | "Lost",
  cabinets: number,
  createdDaysAgo: number,
  expiresInDays: number,
  nextStep: string,
];

export const quotes: FxQuote[] = [
  ["Q-48213", "millstone", "Fairmount Lofts — 24 units", "Multi-unit", "dover-white", 186_400, "Revising", 432, 12, 9, "Re-price with RTA boxes for units 13–24"],
  ["Q-48240", "harborview", "Whitcomb residence, New Castle", "Homeowner", "amesbury-ivory", 31_850, "Verbal yes", 34, 8, 6, "Collect deposit, confirm crown profile"],
  ["Q-48251", "saltmarsh", "Plum Island cottage", "Homeowner", "dover-sage", 18_920, "Sent", 22, 5, 16, "Follow up Thursday — waiting on appliance specs"],
  ["Q-48198", "narragansett", "Oakland Beach duplex", "Remodeler", "essex-white", 22_300, "Sent", 41, 15, 3, "Call Meera for a decision before it lapses"],
  ["Q-48266", "millstone", "Shrewsbury spec home, lot 7", "Builder", "upton-brown", 27_480, "Draft", 31, 2, 28, "Finish island layout in 2020"],
  ["Q-48177", "quarryhill", "Wollaston kitchen + pantry", "Homeowner", "trenton-recessed", 24_150, "Revising", 29, 19, 4, "Customer wants taller uppers; revise and resend"],
  ["Q-48270", "ironbridge", "Elm St. flip, 3 kitchens", "Remodeler", "dover-white", 21_600, "Sent", 54, 3, 21, "Confirm RTA pricing tier"],
  ["Q-48229", "greenmountain", "Shelburne farmhouse", "Homeowner", "upton-brown-recessed", 36_700, "Verbal yes", 38, 10, 11, "Order sample door in Rustic Brown"],
  ["Q-48190", "capeside", "Osterville guest house", "Homeowner", "amesbury-ivory-recessed", 28_900, "Sent", 27, 17, 2, "No reply to the last two emails — raise it in person"],
  ["Q-48274", "cascobay", "Munjoy Hill condo", "Homeowner", "essex-driftwood", 14_250, "Draft", 17, 1, 29, "Measure confirmed; send by Friday"],
  ["Q-48160", "elmcity", "Wooster Square row house", "Remodeler", "essex-truffle", 19_800, "Won", 24, 23, 0, "Converted to order SO-77418"],
  ["Q-48144", "harborview", "Rye Beach remodel", "Homeowner", "amesbury-mist", 42_300, "Won", 46, 30, 0, "Converted to order SO-77402"],
  ["Q-48131", "pioneervalley", "Longmeadow kitchen", "Homeowner", "dover-castle", 17_400, "Lost", 21, 34, 0, "Lost to a big-box quote on price"],
  ["Q-48281", "whalingcity", "First showroom order — displays", "Builder", "amesbury-ivory", 9_600, "Verbal yes", 14, 2, 20, "Approve display discount, submit order"],
  ["Q-48245", "hudsonline", "Riverdale co-op, 6 units", "Multi-unit", "amesbury-white", 71_200, "Sent", 108, 7, 12, "Board approval meeting next Tuesday"],
  ["Q-48259", "brandywine", "Greenville primary bath", "Homeowner", "amesbury-ivory-bath", 8_450, "Verbal yes", 9, 4, 18, "Confirm vanity top lead time"],
  ["Q-48222", "keystone", "Lehigh Valley townhomes ph. 2", "Builder", "dover-white", 96_800, "Revising", 216, 13, 5, "Re-quote after credit review"],
  ["Q-48263", "chesapeake", "Eastport waterfront kitchen", "Homeowner", "amesbury-villa", 33_900, "Sent", 33, 3, 24, "Send finish sample chips"],
  ["Q-48236", "shoreline", "Ortley Beach rebuild", "Remodeler", "trenton-slab", 25_750, "Draft", 30, 6, 22, "Waiting on final measure"],
  ["Q-48205", "libertybell", "Haddonfield galley", "Homeowner", "essex-norwich", 12_600, "Sent", 15, 14, 1, "Call Devon today; homeowner was comparing one other bid"],
];

export type FxOrder = [
  id: string,
  accountId: string,
  po: string,
  project: string,
  styleSlug: string,
  value: number,
  pieces: number,
  build: "Assembled" | "RTA",
  status: "Processing" | "Picking" | "Shipped" | "Delivered" | "Backorder" | "Credit hold",
  placedDaysAgo: number,
  etaInDays: number,
  carrier: string,
  issue: string | null,
];

export const orders: FxOrder[] = [
  ["SO-77402", "harborview", "HV-2291", "Rye Beach remodel", "amesbury-mist", 42_300, 46, "Assembled", "Shipped", 5, 1, "JSI fleet", null],
  ["SO-77418", "elmcity", "EC-0412", "Wooster Square row house", "essex-truffle", 19_800, 24, "Assembled", "Picking", 2, 4, "JSI fleet", null],
  ["SO-77391", "millstone", "MDC-8840", "Fairmount Lofts — model unit", "dover-white", 8_950, 19, "RTA", "Delivered", 9, -2, "JSI fleet", null],
  ["SO-77409", "millstone", "MDC-8851", "Grafton Hill kitchen", "dover-navy", 16_200, 21, "Assembled", "Backorder", 6, 5, "JSI fleet", "2 pcs short — W3042 wall cabinet in Navy. Restock due Thursday."],
  ["SO-77422", "saltmarsh", "SM-1187", "High St. kitchen", "essex-white", 15_400, 20, "Assembled", "Processing", 1, 6, "JSI fleet", null],
  ["SO-77385", "narragansett", "NKS-3306", "Apponaug vanity package", "amesbury-ivory-bath", 6_800, 8, "Assembled", "Delivered", 11, -4, "JSI fleet", null],
  ["SO-77414", "narragansett", "NKS-3319", "Cowesett kitchen", "essex-navy", 23_750, 28, "Assembled", "Shipped", 4, 1, "JSI fleet", null],
  ["SO-77398", "pioneervalley", "PVD-0720", "Forest Park kitchen", "dover-castle", 13_900, 18, "RTA", "Credit hold", 8, 0, "—", "Released when the past-due balance clears. Accounting is waiting on a call back."],
  ["SO-77420", "ironbridge", "IB-5562", "Stock replenishment", "dover-white", 28_400, 96, "RTA", "Picking", 2, 3, "LTL — Estes", null],
  ["SO-77411", "capeside", "CI-0933", "Centerville kitchen", "amesbury-ivory-recessed", 26_100, 30, "Assembled", "Backorder", 5, 7, "JSI fleet", "Crown molding CM8 in Ivory on backorder. Cabinets ready to ship partial."],
  ["SO-77425", "cascobay", "CB-0288", "Deering kitchen", "essex-driftwood", 12_750, 16, "Assembled", "Processing", 0, 7, "JSI fleet", null],
  ["SO-77395", "greenmountain", "GMK-1450", "Williston vanity trio", "upton-bath", 9_300, 11, "Assembled", "Delivered", 10, -3, "LTL — Estes", null],
  ["SO-77416", "hudsonline", "HLK-7719", "Riverdale 4B", "amesbury-white", 18_600, 23, "Assembled", "Shipped", 3, 1, "LTL — XPO", null],
  ["SO-77423", "brandywine", "BCG-2204", "Hockessin kitchen", "essex-haven", 21_300, 26, "Assembled", "Picking", 1, 4, "LTL — XPO", null],
  ["SO-77406", "keystone", "KKS-6610", "Townhomes ph. 1, bldg C", "dover-white", 54_700, 148, "RTA", "Backorder", 7, 6, "LTL — Estes", "12 base cabinets short. Split shipment approved by dealer."],
  ["SO-77419", "chesapeake", "CK-3058", "Severna Park kitchen", "amesbury-villa", 29_400, 31, "Assembled", "Processing", 2, 6, "LTL — XPO", null],
  ["SO-77400", "shoreline", "SDB-0914", "Seaside Heights rebuild", "trenton-slab", 17_850, 22, "Assembled", "Delivered", 9, -1, "LTL — XPO", null],
];

export type FxClaim = [
  id: string,
  accountId: string,
  orderId: string,
  kind: "Freight damage" | "Missing part" | "Finish defect" | "Warranty",
  item: string,
  status: "New" | "Parts ordered" | "In transit" | "Resolved",
  openedDaysAgo: number,
  photos: number,
  note: string,
];

export const claims: FxClaim[] = [
  ["RP-20418", "millstone", "SO-77391", "Freight damage", "B24 base — crushed toe kick", "Parts ordered", 6, 3, "Replacement box picking today. Dealer installing Friday."],
  ["RP-20431", "narragansett", "SO-77385", "Finish defect", "V3021 vanity door — paint chip at rail", "New", 1, 2, "Photos in. Needs rep sign-off to ship a replacement door."],
  ["RP-20402", "greenmountain", "SO-77395", "Missing part", "Hinge pack — 6 soft-close hinges", "In transit", 8, 0, "Shipped parcel, arriving tomorrow."],
  ["RP-20377", "harborview", "SO-77402", "Freight damage", "W3036 wall — split side panel", "New", 0, 4, "Reported at delivery this morning. Homeowner install is Monday."],
  ["RP-20349", "quarryhill", "SO-77360", "Warranty", "Drawer glide — soft-close failed", "Parts ordered", 14, 1, "Second request from dealer. Glide pair on order."],
  ["RP-20390", "capeside", "SO-77355", "Finish defect", "Tall pantry door — color mismatch", "In transit", 11, 3, "Replacement door from the newer finish lot."],
  ["RP-20322", "elmcity", "SO-77340", "Missing part", "Filler strip F3 — Truffle", "Resolved", 21, 0, "Delivered and installed."],
  ["RP-20425", "keystone", "SO-77406", "Freight damage", "3 × B18 base — forklift damage", "New", 2, 6, "Carrier claim opened. Dealer needs units for building C."],
  ["RP-20411", "hudsonline", "SO-77416", "Missing part", "Shelf clips — 2 bags", "In transit", 3, 0, "Parcel out for delivery."],
  ["RP-20368", "chesapeake", "SO-77330", "Warranty", "Hinge — soft-close weak on 2 doors", "Resolved", 17, 2, "Hinges replaced."],
];

export type FxLead = [
  id: string,
  territoryId: string,
  name: string,
  city: string,
  state: string,
  zip: string,
  source: "Visualizer" | "Find a dealer" | "Contact form",
  styleSlug: string | null,
  ageHours: number,
  status: "New" | "Routed" | "Contacted" | "Quoted",
  accountId: string | null,
  note: string,
];

export const leads: FxLead[] = [
  ["L-9041", "ne", "Rachel M.", "Kittery", "ME", "03904", "Visualizer", "amesbury-ivory", 2, "New", null, "Rendered her kitchen in Amesbury Ivory and Dover Sage. Asked about timing for a March remodel."],
  ["L-9038", "ne", "Paul D.", "Cranston", "RI", "02920", "Visualizer", "essex-navy", 5, "New", null, "Island in navy, perimeter in white. Budget noted as $25–30K."],
  ["L-9033", "ne", "Kim & Aaron S.", "Shrewsbury", "MA", "01545", "Find a dealer", null, 19, "Routed", "millstone", "Building new. Wants to see doors in person."],
  ["L-9027", "ne", "Olivia T.", "Hingham", "MA", "02043", "Visualizer", "trenton-recessed", 28, "Routed", "quarryhill", "Routed yesterday — dealer hasn't opened it yet."],
  ["L-9019", "ne", "Marcus B.", "Falmouth", "MA", "02540", "Contact form", null, 52, "Contacted", "capeside", "Second home. Dealer has a measure booked."],
  ["L-9008", "ne", "Jen W.", "Exeter", "NH", "03833", "Visualizer", "amesbury-mist", 96, "Quoted", "harborview", "Quote Q-48240 followed from this lead."],
  ["L-9036", "ma", "Tariq H.", "White Plains", "NY", "10601", "Visualizer", "amesbury-white", 7, "New", null, "Condo kitchen. Needs board-compliant delivery windows."],
  ["L-9030", "ma", "Susan K.", "Newark", "DE", "19711", "Find a dealer", null, 24, "Routed", "brandywine", "Looking at a primary bath vanity."],
  ["L-9014", "ma", "Bill & Ann R.", "Bethlehem", "PA", "18018", "Visualizer", "dover-white", 70, "Contacted", "keystone", "Dealer called; homeowner comparing two quotes."],
];

export type FxStop = [
  id: string,
  repId: string,
  accountId: string,
  time: string,
  minutes: number,
  kind: "Showroom visit" | "Line training" | "Display install" | "Jobsite" | "Prospect call",
  purpose: string,
];

export const stops: FxStop[] = [
  ["S-1", "rep-ne", "whalingcity", "08:30", 60, "Display install", "Walk the floor plan for the first Amesbury Ivory display. Load the ProKitchen catalog."],
  ["S-2", "rep-ne", "quarryhill", "10:15", 45, "Showroom visit", "Revised quote for the Wollaston kitchen. Talk through the past-due invoices with Tom."],
  ["S-3", "rep-ne", "narragansett", "12:30", 75, "Line training", "Lunch-and-learn for two new designers: Designer vs. Premier construction."],
  ["S-4", "rep-ne", "capeside", "14:45", 40, "Showroom visit", "Osterville quote expires in 2 days. Inspect the damaged Norwich display door."],
  ["S-5", "rep-ne", "millstone", "16:15", 30, "Jobsite", "Fairmount Lofts walkthrough with the builder — confirm unit 13–24 scope."],
  ["S-6", "rep-ma", "hudsonline", "09:00", 60, "Showroom visit", "Riverdale co-op quote before the board meeting."],
  ["S-7", "rep-ma", "keystone", "11:30", 45, "Showroom visit", "Backorder split shipment and the credit review."],
  ["S-8", "rep-ma", "chesapeake", "14:30", 50, "Display install", "Measure for the Yarmouth display refresh."],
];

export type FxVisit = [
  accountId: string,
  daysAgo: number,
  kind: FxStop[5],
  summary: string,
];

export const visits: FxVisit[] = [
  ["harborview", 9, "Showroom visit", "Reviewed the Whitcomb quote. Dana wants the Mist vignette ahead of spring; sent the display order form."],
  ["harborview", 37, "Line training", "Premier construction walk-through with both designers."],
  ["millstone", 4, "Jobsite", "Model unit installed at Fairmount. Builder asked for RTA pricing on the back half."],
  ["millstone", 25, "Showroom visit", "Quarterly review. Yarmouth display is dated — proposed a swap."],
  ["saltmarsh", 16, "Showroom visit", "Dropped off Sage and Navy sample doors. Three island quotes pending."],
  ["quarryhill", 31, "Showroom visit", "Tom is short a designer. Offered quoting support on larger jobs."],
  ["narragansett", 12, "Showroom visit", "Vanity display is converting. Two new hires need line training."],
  ["ironbridge", 22, "Prospect call", "Reviewed RTA volume pricing for the flipper accounts."],
  ["elmcity", 38, "Jobsite", "Checked the Wooster Square install. Clean job, no punch list."],
  ["capeside", 19, "Showroom visit", "Norwich display door is chipped. Holly wants a replacement before the season."],
  ["greenmountain", 47, "Showroom visit", "Long drive, good meeting. Sam wants an Upton vanity display."],
  ["cascobay", 26, "Showroom visit", "Proposed a second display. Noah is leaning Amesbury White."],
  ["whalingcity", 6, "Showroom visit", "Onboarding visit. Carla signed the display agreement."],
  ["pioneervalley", 63, "Showroom visit", "Greg is quoting less. Discussed the past-due balance."],
  ["hudsonline", 7, "Showroom visit", "Riverdale co-op scope review."],
  ["brandywine", 14, "Showroom visit", "Showed the Premier bath line."],
  ["keystone", 29, "Showroom visit", "Phase 2 pricing. Marge flagged cash flow."],
  ["shoreline", 20, "Jobsite", "Seaside Heights delivery inspection."],
  ["chesapeake", 11, "Showroom visit", "Yarmouth display is dated; Renee wants Amesbury Ivory."],
  ["libertybell", 44, "Prospect call", "Pitched a starter display."],
];

// Relative weekly shipments for the last twelve weeks, oldest first.
export const weeklyShape = [0.86, 0.93, 1.01, 0.9, 1.08, 0.97, 1.04, 1.13, 0.95, 1.07, 1.11, 1.16];

export const warehouses = ["Fall River, MA", "Atlanta, GA", "Bolingbrook, IL", "Denver, CO"];

type Status = "In stock" | "Low" | "Backorder";

export const stock: { collection: string; series: string; status: [Status, Status, Status, Status] }[] = [
  { collection: "Dover", series: "Designer", status: ["In stock", "In stock", "In stock", "In stock"] },
  { collection: "Essex", series: "Designer", status: ["In stock", "In stock", "Low", "In stock"] },
  { collection: "Trenton", series: "Designer", status: ["In stock", "Low", "In stock", "In stock"] },
  { collection: "Yarmouth", series: "Designer", status: ["Low", "In stock", "In stock", "Backorder"] },
  { collection: "Amesbury", series: "Premier", status: ["In stock", "In stock", "In stock", "Low"] },
  { collection: "Upton", series: "Premier", status: ["In stock", "Low", "In stock", "In stock"] },
  { collection: "Accent colors", series: "Accent", status: ["Low", "In stock", "Backorder", "In stock"] },
];

// Planning figures for the field estimator. Illustrative only — the real
// numbers come from the price book once it is connected.
export const priceIndex = [
  { series: "Designer", lowPerFoot: 165, highPerFoot: 230 },
  { series: "Accent", lowPerFoot: 185, highPerFoot: 255 },
  { series: "Premier", lowPerFoot: 215, highPerFoot: 310 },
];
