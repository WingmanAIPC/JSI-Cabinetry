// Response hardening shared by next.config.ts (static headers) and the proxy
// (per-request CSP). Kept dependency-free so both can import it.

export const HSTS_MAX_AGE_SECONDS = 63_072_000; // 2 years

export const SIGN_IN_LIMITS = {
  perAccount: { limit: 5, windowMs: 15 * 60 * 1000 },
  perIp: { limit: 20, windowMs: 15 * 60 * 1000 },
} as const;

export const IDLE_LOCK_MINUTES = 15;

export const staticSecurityHeaders = [
  {
    key: "Strict-Transport-Security",
    value: `max-age=${HSTS_MAX_AGE_SECONDS}; includeSubDomains`,
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), browsing-topics=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
];

// Routes that hold business data: never cached, never indexed.
export const privateRouteHeaders = [
  { key: "Cache-Control", value: "private, no-store, max-age=0" },
  { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
];

export function contentSecurityPolicy(
  nonce: string,
  options: { dev: boolean; https: boolean; supabaseHost?: string | null },
) {
  const storage = options.supabaseHost
    ? `https://${options.supabaseHost}`
    : "https://*.supabase.co";

  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    // Scripts run only with this request's nonce. No inline handlers, no eval in production.
    "script-src": [
      "'self'",
      `'nonce-${nonce}'`,
      "'strict-dynamic'",
      ...(options.dev ? ["'unsafe-eval'"] : []),
    ],
    // React and Radix set inline style attributes; stylesheets themselves are same-origin.
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": [
      "'self'",
      "data:",
      "blob:",
      "https://www.jsicabinetry.com",
      storage,
      "https://*.higgsfield.ai",
    ],
    "media-src": ["'self'", "blob:"],
    "font-src": ["'self'"],
    // The browser only ever talks to this origin; Supabase is reached server-side.
    "connect-src": ["'self'", ...(options.dev ? ["ws:"] : [])],
    "manifest-src": ["'self'"],
    "worker-src": ["'self'", "blob:"],
    "frame-src": ["'none'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
    ...(options.https ? { "upgrade-insecure-requests": [] } : {}),
  };

  return Object.entries(directives)
    .map(([name, values]) => [name, ...values].join(" "))
    .join("; ");
}
