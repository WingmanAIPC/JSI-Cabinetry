import "server-only";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import type { RepSession } from "@/lib/rep/session";

// "Has this person seen the welcome tour?" There are no rep tables yet, so the
// answer lives in a cookie instead of on a profile row. It carries a one-way
// fingerprint of the user and role — nothing the server trusts for access —
// so a second person signing in on the same phone still gets their own tour.
const TOUR_COOKIE = "jsi_rep_tour";
const ONE_YEAR_SECONDS = 31_536_000;

function tourKey(session: RepSession) {
  return createHash("sha256")
    .update(`tour:${session.userId}:${session.role}`)
    .digest("hex")
    .slice(0, 16);
}

export async function tourSeen(session: RepSession) {
  return (await cookies()).get(TOUR_COOKIE)?.value === tourKey(session);
}

export async function markTourSeen(session: RepSession) {
  (await cookies()).set(TOUR_COOKIE, tourKey(session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/rep",
    maxAge: ONE_YEAR_SECONDS,
  });
}
