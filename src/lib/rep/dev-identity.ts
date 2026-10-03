// Local preview identity for working on the rep dashboard without a Supabase
// account. It exists only under `next dev`: production builds inline
// NODE_ENV as "production", so this returns null there no matter what the
// environment says, and it is refused outright on Vercel.
//
//   REP_DEV_IDENTITY=manager      all territories
//   REP_DEV_IDENTITY=rep:rep-ne   one rep's book
export function devIdentityPersona() {
  if (process.env.NODE_ENV !== "development") return null;
  if (process.env.VERCEL) return null;
  const value = process.env.REP_DEV_IDENTITY?.trim();
  if (!value) return null;
  if (value === "manager") return { role: "manager" as const, repId: null };
  const match = /^rep:([a-z0-9-]{1,32})$/.exec(value);
  if (match) return { role: "rep" as const, repId: match[1] };
  return null;
}
