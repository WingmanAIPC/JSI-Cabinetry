import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { devIdentityPersona } from "@/lib/rep/dev-identity";
import { contentSecurityPolicy, privateRouteHeaders } from "@/lib/security/policy";
import {
  sessionCookieOptions,
  supabaseConfigured,
  supabaseHost,
} from "@/lib/supabase/cookies";

// Areas that require a signed-in user. This is the outer gate: it keeps
// anonymous traffic from reaching the pages at all. Each page and server
// action still re-checks identity and role in the data layer.
const GATED_AREAS = [
  { prefix: "/rep", login: "/rep/login" },
  { prefix: "/admin", login: "/admin/login" },
];

function under(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const area = GATED_AREAS.find((item) => under(pathname, item.prefix));
  const onLogin = area?.login === pathname;

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = contentSecurityPolicy(nonce, {
    dev: process.env.NODE_ENV === "development",
    https: request.nextUrl.protocol === "https:",
    supabaseHost: supabaseHost(),
  });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  let response = NextResponse.next({ request: { headers: requestHeaders } });

  let signedIn = false;
  if (supabaseConfigured()) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookieOptions: sessionCookieOptions(),
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
            response = NextResponse.next({ request: { headers: requestHeaders } });
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options),
            );
          },
        },
      },
    );
    const { data } = await supabase.auth.getUser();
    signedIn = Boolean(data.user);
  }

  if (area && !onLogin && !signedIn && !(area.prefix === "/rep" && devIdentityPersona())) {
    const login = request.nextUrl.clone();
    login.pathname = area.login;
    login.search = "";
    if (request.method === "GET" && pathname !== area.prefix) {
      login.searchParams.set("next", `${pathname}${search}`);
    }
    // 303 so a blocked POST (a server action) is not replayed at the login page.
    response = NextResponse.redirect(login, 303);
  }

  response.headers.set("Content-Security-Policy", csp);
  if (area) {
    for (const header of privateRouteHeaders) {
      response.headers.set(header.key, header.value);
    }
  }
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|mp4|webm|woff2|webmanifest)$).*)",
  ],
};
