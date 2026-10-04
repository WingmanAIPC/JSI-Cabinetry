import "server-only";
import { createHash } from "node:crypto";

// Structured security events. They land in the platform's runtime logs as one
// JSON object per line, ready for a log drain into a SIEM. Raw emails, IPs and
// free-text input never go in here; identifiers are fingerprinted.

export type AuditEvent =
  | "auth.signin.ok"
  | "auth.signin.failed"
  | "auth.signin.throttled"
  | "auth.mfa.ok"
  | "auth.mfa.failed"
  | "auth.mfa.enrolled"
  | "auth.mfa.removed"
  | "auth.signout"
  | "auth.idle_lock"
  | "auth.code.requested"
  | "auth.code.ok"
  | "auth.code.failed"
  | "auth.password.set"
  | "admin.access.granted"
  | "admin.access.revoked"
  | "access.denied"
  | "rep.visit.logged"
  | "rep.lead.routed"
  | "rep.claim.filed"
  | "rep.sample.requested"
  | "lead.submitted"
  | "lead.throttled";

export function fingerprint(value: string) {
  const salt = process.env.AUDIT_SALT || "jsi-rep-audit";
  return createHash("sha256").update(`${salt}:${value}`).digest("hex").slice(0, 16);
}

export function audit(
  event: AuditEvent,
  detail: Record<string, string | number | boolean | null | undefined> = {},
) {
  console.info(
    JSON.stringify({ audit: true, ts: new Date().toISOString(), event, ...detail }),
  );
}
