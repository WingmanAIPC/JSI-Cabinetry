import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { devIdentityPersona } from "@/lib/rep/dev-identity";
import { supabaseConfigured } from "@/lib/supabase/cookies";
import { createClient } from "@/lib/supabase/server";

export type RepRole = "rep" | "manager";

export type RepSession = {
  userId: string;
  email: string;
  name: string | null;
  role: RepRole;
  /** The rep whose book this user works. Null for managers, who see every territory. */
  repId: string | null;
  mfa: "verified" | "not-enrolled";
  lastSignInAt: string | null;
  /** True only for the local preview identity under `next dev`. */
  preview: boolean;
};

export type AuthState =
  | { status: "anonymous" }
  | { status: "unconfigured" }
  | { status: "needs-mfa"; email: string }
  | { status: "forbidden"; email: string }
  | { status: "ok"; session: RepSession };

function displayName(meta: Record<string, unknown>) {
  for (const key of ["full_name", "name"]) {
    const value = meta[key];
    if (typeof value === "string" && value.trim()) return value.trim().slice(0, 60);
  }
  return null;
}

// One identity lookup per request, shared by the layout, every page and every
// data-layer call. Supabase validates the session with its auth server here;
// nothing is trusted from the cookie alone.
export const getAuthState = cache(async (): Promise<AuthState> => {
  const persona = devIdentityPersona();
  if (persona) {
    return {
      status: "ok",
      session: {
        userId: "00000000-0000-4000-8000-000000000000",
        email: "preview@localhost",
        name: persona.role === "manager" ? "Morgan Ellis" : null,
        role: persona.role,
        repId: persona.repId,
        mfa: "not-enrolled",
        lastSignInAt: null,
        preview: true,
      },
    };
  }

  if (!supabaseConfigured()) return { status: "unconfigured" };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "anonymous" };
  const email = user.email ?? "";

  // A user who has enrolled a second factor must present it before anything loads.
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
    return { status: "needs-mfa", email };
  }

  // Roles live in app_metadata, which only the service role can write.
  // user_metadata is user-editable and is never consulted for access.
  const app = (user.app_metadata ?? {}) as Record<string, unknown>;
  let role: RepRole | null =
    app.jsi_role === "rep" || app.jsi_role === "manager" ? app.jsi_role : null;
  const repId = typeof app.jsi_rep_id === "string" ? app.jsi_rep_id : null;

  if (!role) {
    const { data } = await supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();
    if (data) role = "manager";
  }

  if (!role || (role === "rep" && !repId)) return { status: "forbidden", email };

  return {
    status: "ok",
    session: {
      userId: user.id,
      email,
      name:
        displayName(app) ?? displayName((user.user_metadata ?? {}) as Record<string, unknown>),
      role,
      repId: role === "rep" ? repId : null,
      mfa: aal?.currentLevel === "aal2" ? "verified" : "not-enrolled",
      lastSignInAt: user.last_sign_in_at ?? null,
      preview: false,
    },
  };
});

export async function requireRep(): Promise<RepSession> {
  const state = await getAuthState();
  if (state.status === "ok") return state.session;
  redirect("/rep/login");
}
