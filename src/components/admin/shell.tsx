"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  ChevronRight,
  Ellipsis,
  Globe,
  House,
  Images,
  Inbox,
  KeyRound,
  LayoutGrid,
  LockKeyhole,
  LogOut,
  Store,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";
import { signOut } from "@/lib/auth/actions";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

type Section = { key: string; href: string; label: string; short: string; icon: LucideIcon };

// What an administrator does most sits in the tab bar; the content libraries
// they visit less often sit behind "More" on a phone.
const everyday: Section[] = [
  { key: "", href: "/admin", label: "Home", short: "Home", icon: House },
  { key: "leads", href: "/admin/leads", label: "Leads", short: "Leads", icon: Inbox },
  { key: "access", href: "/admin/access", label: "Portal access", short: "Access", icon: KeyRound },
  { key: "dealers", href: "/admin/dealers", label: "Dealers", short: "Dealers", icon: Store },
];
const content: Section[] = [
  { key: "catalog", href: "/admin/catalog", label: "Catalog", short: "Catalog", icon: LayoutGrid },
  { key: "gallery", href: "/admin/gallery", label: "Gallery", short: "Gallery", icon: Images },
  { key: "jobs", href: "/admin/jobs", label: "Visualizer renders", short: "Renders", icon: WandSparkles },
];

const elsewhere = [
  { href: "/rep", label: "Rep portal", icon: BriefcaseBusiness },
  { href: "/", label: "Public site", icon: Globe },
];

function Wordmark({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/admin" className="inline-flex items-center gap-2.5" aria-label="JSI site admin home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={inverted ? "/images/jsi-icon.png" : "/images/JSIkit/JSI Logo Icon.png"}
        alt=""
        width={32}
        height={24}
        className={cn("h-6 w-auto shrink-0", inverted && "brightness-0 invert")}
      />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "text-[15px] font-semibold tracking-[0.18em]",
            inverted ? "text-ivory" : "text-navy",
          )}
        >
          JSI
        </span>
        <span
          className={cn(
            "text-[9px] font-medium uppercase tracking-[0.3em]",
            inverted ? "text-ivory/55" : "text-navy/50",
          )}
        >
          Site Admin
        </span>
      </span>
    </Link>
  );
}

function SignOutButton({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <form action={signOut}>
      <input type="hidden" name="area" value="admin" />
      <button type="submit" className={className}>
        {children}
      </button>
    </form>
  );
}

// Chrome for the site admin. It only decorates: every page and every action
// checks for an administrator itself.
export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  // The sign-in screen brings its own frame.
  if (pathname === "/admin/login") return children;

  const key = pathname.split("/")[2] ?? "";
  const current = [...everyday, ...content].find((section) => section.key === key);
  const inContent = content.some((section) => section.key === key);
  // The slot the tab bar's indicator rests on: four tabs, then "More".
  const slot =
    menuOpen || inContent
      ? everyday.length
      : everyday.findIndex((section) => section.key === key);

  return (
    <div className="min-h-dvh bg-ivory text-navy">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col bg-navy text-ivory lg:flex">
        <div className="px-6 pb-6 pt-7">
          <Wordmark inverted />
        </div>
        <nav aria-label="Primary" className="flex-1 space-y-7 overflow-y-auto px-3 pb-6">
          {[
            { title: "Manage", items: everyday },
            { title: "Site content", items: content },
          ].map((group) => (
            <div key={group.title}>
              <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-ivory/35">
                {group.title}
              </p>
              <ul className="mt-2 space-y-0.5">
                {group.items.map((section) => {
                  const active = section.key === key;
                  return (
                    <li key={section.href}>
                      <Link
                        href={section.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "rep-press flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory",
                          active
                            ? "bg-ivory text-navy shadow-[0_8px_20px_rgba(0,0,0,0.25)]"
                            : "text-ivory/70 hover:bg-ivory/[0.08] hover:text-ivory",
                        )}
                      >
                        <section.icon className="size-[18px]" aria-hidden />
                        {section.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <div>
            <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-ivory/35">
              Elsewhere
            </p>
            <ul className="mt-2 space-y-0.5">
              {elsewhere.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="rep-press group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium text-ivory/70 hover:bg-ivory/[0.08] hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
                  >
                    <item.icon className="size-[18px]" aria-hidden />
                    <span className="flex-1">{item.label}</span>
                    <ArrowUpRight className="size-3.5 text-ivory/35 group-hover:text-ivory/70" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
        <div className="border-t border-ivory/10 p-4">
          <SignOutButton className="rep-press flex h-11 w-full items-center justify-center gap-2 rounded-full bg-ivory/[0.08] text-sm font-semibold text-ivory hover:bg-ivory/15 focus-visible:outline-2 focus-visible:outline-ivory">
            <LogOut className="size-4" aria-hidden />
            Sign out
          </SignOutButton>
          <p className="mt-3 flex items-start gap-1.5 px-1 text-[11px] leading-relaxed text-ivory/45">
            <LockKeyhole className="mt-0.5 size-3 shrink-0" aria-hidden />
            Administrators only. Changes here go live on the public site.
          </p>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 border-b border-navy/[0.06] bg-ivory/85 pt-[env(safe-area-inset-top)] backdrop-blur-xl lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Wordmark />
          <span
            key={current?.short}
            className="rep-fade text-[11px] font-semibold uppercase tracking-[0.18em] text-navy/45"
          >
            {current?.short ?? "Admin"}
          </span>
        </div>
      </header>

      <div className="lg:pl-[264px]">
        <main className="rep-stagger mx-auto w-full max-w-[1180px] px-4 pb-[calc(6.75rem+env(safe-area-inset-bottom))] sm:px-6 lg:px-10 lg:pb-14">
          {children}
        </main>
      </div>

      {/* Mobile tab bar */}
      <nav
        aria-label="Primary"
        className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 lg:hidden"
      >
        <div className="relative mx-auto max-w-md rounded-full bg-navy/95 p-1.5 shadow-[0_18px_40px_-12px_rgba(11,31,58,0.65)] backdrop-blur-xl">
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-y-1.5 left-1.5 w-[calc((100%-0.75rem)/5)] rounded-full bg-ivory transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.34,1.3,0.64,1)] motion-reduce:transition-none",
              slot < 0 && "opacity-0",
            )}
            style={{ transform: `translateX(${Math.max(slot, 0) * 100}%)` }}
          />
          <ul className="relative grid grid-cols-5">
            {everyday.map((section, index) => (
              <li key={section.href}>
                <Link
                  href={section.href}
                  aria-current={section.key === key ? "page" : undefined}
                  className={cn(
                    "rep-press flex h-[52px] flex-col items-center justify-center gap-0.5 rounded-full text-[10px] font-semibold tracking-wide focus-visible:outline-2 focus-visible:outline-ivory",
                    index === slot ? "text-navy" : "text-ivory/65",
                  )}
                >
                  <section.icon className="size-[19px]" aria-hidden />
                  {section.short}
                </Link>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-haspopup="dialog"
                className={cn(
                  "rep-press flex h-[52px] w-full flex-col items-center justify-center gap-0.5 rounded-full text-[10px] font-semibold tracking-wide focus-visible:outline-2 focus-visible:outline-ivory",
                  slot === everyday.length ? "text-navy" : "text-ivory/65",
                )}
              >
                <Ellipsis className="size-[19px]" aria-hidden />
                More
              </button>
            </li>
          </ul>
        </div>
      </nav>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          side="bottom"
          className="gap-0 rounded-t-[28px] border-navy/10 bg-ivory pb-[calc(1rem+env(safe-area-inset-bottom))]"
        >
          <SheetHeader className="px-5 pb-2 pt-5 text-left">
            <SheetTitle className="font-heading text-lg text-navy">Site admin</SheetTitle>
            <SheetDescription className="text-xs text-navy/55">
              Leads, dealers, catalog and gallery for the public site.
            </SheetDescription>
          </SheetHeader>
          <ul className="px-3 py-2">
            {[...content, ...elsewhere].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="rep-press flex items-center gap-3 rounded-2xl px-3 py-3 text-[15px] font-medium text-navy hover:bg-navy/[0.05]"
                >
                  <span className="flex size-9 items-center justify-center rounded-full bg-navy/[0.06]">
                    <item.icon className="size-[18px]" aria-hidden />
                  </span>
                  <span className="flex-1">{item.label}</span>
                  <ChevronRight className="size-4 text-navy/30" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mx-5 border-t border-navy/10 pt-3">
            <SignOutButton className="rep-press flex w-full items-center justify-center gap-2 rounded-full border border-navy/20 py-3 text-sm font-semibold text-navy hover:bg-navy hover:text-ivory">
              <LogOut className="size-4" aria-hidden />
              Sign out
            </SignOutButton>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-navy/45">
              <LockKeyhole className="size-3" aria-hidden />
              Administrators only
            </p>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
