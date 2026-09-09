"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const links = [
  { href: "/admin", label: "Leads" },
  { href: "/admin/dealers", label: "Dealers" },
  { href: "/admin/catalog", label: "Catalog" },
  { href: "/admin/gallery", label: "Gallery" },
  { href: "/admin/jobs", label: "Visualizer jobs" },
];

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  if (pathname === "/admin/login") return null;

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="border-b border-navy/10 bg-stone">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 text-sm">
        <div className="flex gap-4 overflow-x-auto">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={pathname === link.href ? "font-medium text-navy" : "text-navy/60"}
            >
              {link.label}
            </Link>
          ))}
        </div>
        <button className="shrink-0 text-navy/50 hover:text-navy" onClick={signOut}>
          Sign out
        </button>
      </div>
    </div>
  );
}
