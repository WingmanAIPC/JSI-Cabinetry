"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/lib/auth/actions";

const links = [
  { href: "/admin", label: "Leads" },
  { href: "/admin/dealers", label: "Dealers" },
  { href: "/admin/catalog", label: "Catalog" },
  { href: "/admin/gallery", label: "Gallery" },
  { href: "/admin/jobs", label: "Visualizer jobs" },
  { href: "/rep", label: "Rep portal" },
];

export function AdminNav() {
  const pathname = usePathname();
  if (pathname === "/admin/login") return null;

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
        <form action={signOut} className="shrink-0">
          <input type="hidden" name="area" value="admin" />
          <button type="submit" className="text-navy/50 hover:text-navy">
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
