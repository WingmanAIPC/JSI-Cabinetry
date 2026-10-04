"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { startTransition, useRef, useState } from "react";
import {
  ChevronRight,
  Compass,
  Ellipsis,
  House,
  Inbox,
  LockKeyhole,
  LogOut,
  Ruler,
  ShieldCheck,
  Smartphone,
  SquareKanban,
  Store,
  Truck,
  UsersRound,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { finishTour } from "@/app/rep/(app)/actions";
import { signOut } from "@/lib/auth/actions";
import { initials } from "@/lib/rep/format";
import type { TourFacts } from "@/lib/rep/types";
import { cn } from "@/lib/utils";
import { Onboarding } from "@/components/rep/onboarding";
import { Avatar } from "@/components/rep/ui";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export type ShellViewer = {
  name: string | null;
  email: string;
  title: string;
  territory: string;
  states: string;
  role: "rep" | "manager";
  preview: boolean;
};

type NavItem = { href: string; label: string; icon: LucideIcon; badge?: number };
type TourStart = "start" | "install";

const ICON_ON_DARK = "/images/jsi-icon.png";
const SHEET_EXIT_MS = 220;

function isActive(pathname: string, href: string) {
  return href === "/rep" ? pathname === "/rep" : pathname.startsWith(href);
}

function Wordmark({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/rep" className="inline-flex items-center gap-2.5" aria-label="JSI Rep Portal home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={inverted ? ICON_ON_DARK : "/images/JSIkit/JSI Logo Icon.png"}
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
          Rep Portal
        </span>
      </span>
    </Link>
  );
}

function SignOutButton({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <form action={signOut}>
      <input type="hidden" name="area" value="rep" />
      <button type="submit" className={className}>
        {children}
      </button>
    </form>
  );
}

export function RepShell({
  viewer,
  counts,
  tour,
  children,
}: {
  viewer: ShellViewer;
  counts: { leads: number; service: number };
  tour: { facts: TourFacts; firstRun: boolean; idleMinutes: number };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [tourState, setTourState] = useState<{ open: boolean; startAt: TourStart; instant: boolean }>(
    { open: tour.firstRun, startAt: "start", instant: tour.firstRun },
  );
  const unseen = useRef(tour.firstRun);

  const primary: NavItem[] = [
    viewer.role === "manager"
      ? { href: "/rep", label: "Team", icon: UsersRound }
      : { href: "/rep", label: "Today", icon: House },
    { href: "/rep/accounts", label: "Accounts", icon: Store },
    { href: "/rep/pipeline", label: "Pipeline", icon: SquareKanban },
    { href: "/rep/orders", label: "Orders", icon: Truck },
  ];
  const secondary: NavItem[] = [
    { href: "/rep/leads", label: "Leads", icon: Inbox, badge: counts.leads },
    { href: "/rep/service", label: "Service", icon: Wrench, badge: counts.service },
    { href: "/rep/tools", label: "Toolkit", icon: Ruler },
    { href: "/rep/security", label: "Security", icon: ShieldCheck },
  ];
  const help: { label: string; icon: LucideIcon; startAt: TourStart }[] = [
    { label: "Take the tour", icon: Compass, startAt: "start" },
    { label: "Add to Home Screen", icon: Smartphone, startAt: "install" },
  ];
  const all = [...primary, ...secondary];
  const current = all.find((item) => isActive(pathname, item.href));
  const moreActive = secondary.some((item) => isActive(pathname, item.href));
  // The slot the tab bar's indicator rests on: four tabs, then "More".
  const slot = menuOpen || moreActive ? primary.length : primary.findIndex((item) => isActive(pathname, item.href));
  const badgeTotal = counts.leads + counts.service;
  const avatar = initials(viewer.name ?? viewer.email);

  const closeTour = () => {
    setTourState((state) => ({ ...state, open: false }));
    if (unseen.current) {
      unseen.current = false;
      startTransition(async () => {
        await finishTour();
      });
    }
  };
  const openTour = (startAt: TourStart) => {
    const wasOpen = menuOpen;
    setMenuOpen(false);
    // Let the menu sheet finish closing so the two dialogs don't fight over focus.
    window.setTimeout(
      () => setTourState({ open: true, startAt, instant: false }),
      wasOpen ? SHEET_EXIT_MS : 0,
    );
  };

  return (
    <div className="min-h-dvh bg-ivory text-navy">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col bg-navy text-ivory lg:flex">
        <div className="px-6 pb-6 pt-7">
          <Wordmark inverted />
        </div>
        <nav aria-label="Primary" className="flex-1 space-y-7 overflow-y-auto px-3 pb-6">
          {[
            { title: viewer.role === "manager" ? "Sales" : "Field", items: primary },
            { title: "Workbench", items: secondary },
          ].map((group) => (
            <div key={group.title}>
              <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-ivory/35">
                {group.title}
              </p>
              <ul className="mt-2 space-y-0.5">
                {group.items.map((item) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "rep-press flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory",
                          active
                            ? "bg-ivory text-navy shadow-[0_8px_20px_rgba(0,0,0,0.25)]"
                            : "text-ivory/70 hover:bg-ivory/[0.08] hover:text-ivory",
                        )}
                      >
                        <item.icon className="size-[18px]" aria-hidden />
                        <span className="flex-1">{item.label}</span>
                        {item.badge ? (
                          <span
                            className={cn(
                              "rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none",
                              active ? "bg-navy text-ivory" : "bg-ivory/15 text-ivory",
                            )}
                          >
                            {item.badge}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <div>
            <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-ivory/35">
              Help
            </p>
            <ul className="mt-2 space-y-0.5">
              {help.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => openTour(item.startAt)}
                    className="rep-press flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm font-medium text-ivory/70 hover:bg-ivory/[0.08] hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
                  >
                    <item.icon className="size-[18px]" aria-hidden />
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </nav>
        <div className="border-t border-ivory/10 p-4">
          <div className="flex items-center gap-3 rounded-2xl bg-ivory/[0.06] p-3">
            <Avatar label={avatar} className="bg-ivory text-navy" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{viewer.name ?? viewer.email}</p>
              <p className="truncate text-xs text-ivory/55">{viewer.territory}</p>
            </div>
            <SignOutButton className="flex size-8 items-center justify-center rounded-full text-ivory/60 transition-colors hover:bg-ivory/10 hover:text-ivory focus-visible:outline-2 focus-visible:outline-ivory">
              <LogOut className="size-4" aria-hidden />
              <span className="sr-only">Sign out</span>
            </SignOutButton>
          </div>
          <p className="mt-3 flex items-center gap-1.5 px-1 text-[11px] text-ivory/45">
            <LockKeyhole className="size-3" aria-hidden />
            {viewer.preview ? "Local preview identity" : "Encrypted connection · auto-locks when idle"}
          </p>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 border-b border-navy/[0.06] bg-ivory/85 pt-[env(safe-area-inset-top)] backdrop-blur-xl lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Wordmark />
          <div className="flex items-center gap-2.5">
            <span
              key={current?.label}
              className="rep-fade text-[11px] font-semibold uppercase tracking-[0.18em] text-navy/45"
            >
              {current?.label ?? "Portal"}
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="rep-press rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
              aria-label="Open account menu"
            >
              <Avatar label={avatar} className="size-8" />
            </button>
          </div>
        </div>
      </header>

      <div className="lg:pl-[264px]">
        <main className="rep-stagger mx-auto w-full max-w-[1180px] px-4 pb-[calc(6.75rem+env(safe-area-inset-bottom))] sm:px-6 lg:px-10 lg:pb-14">
          {viewer.preview ? (
            <p
              data-still
              className="mt-3 rounded-2xl border border-dashed border-navy/20 bg-white/60 px-3.5 py-2 text-xs text-navy/60 lg:mt-6"
            >
              Local preview — signed in with a development identity, showing sample data.
            </p>
          ) : null}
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
            {primary.map((item, index) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "rep-press flex h-[52px] flex-col items-center justify-center gap-0.5 rounded-full text-[10px] font-semibold tracking-wide focus-visible:outline-2 focus-visible:outline-ivory",
                      slot === index ? "text-navy" : "text-ivory/65",
                    )}
                  >
                    <item.icon className="size-[19px]" aria-hidden />
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-haspopup="dialog"
                className={cn(
                  "rep-press relative flex h-[52px] w-full flex-col items-center justify-center gap-0.5 rounded-full text-[10px] font-semibold tracking-wide focus-visible:outline-2 focus-visible:outline-ivory",
                  slot === primary.length ? "text-navy" : "text-ivory/65",
                )}
              >
                <Ellipsis className="size-[19px]" aria-hidden />
                More
                {badgeTotal ? (
                  <span className="absolute right-[22%] top-2 flex size-4 items-center justify-center rounded-full bg-[#c98a2b] text-[9px] font-bold leading-none text-navy">
                    {badgeTotal}
                    <span className="sr-only"> items need attention</span>
                  </span>
                ) : null}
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
          <SheetHeader className="px-5 pb-2 pt-5">
            <div className="flex items-center gap-3">
              <Avatar label={avatar} className="size-11 text-sm" />
              <div className="min-w-0 text-left">
                <SheetTitle className="truncate font-heading text-lg text-navy">
                  {viewer.name ?? viewer.email}
                </SheetTitle>
                <SheetDescription className="truncate text-xs text-navy/55">
                  {viewer.title} · {viewer.territory}
                </SheetDescription>
              </div>
            </div>
          </SheetHeader>
          <ul className="px-3 py-2">
            {secondary.map((item) => (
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
                  {item.badge ? (
                    <span className="rounded-full bg-navy px-2 py-0.5 text-[11px] font-semibold text-ivory">
                      {item.badge}
                    </span>
                  ) : null}
                  <ChevronRight className="size-4 text-navy/30" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mx-5 grid grid-cols-2 gap-2 border-t border-navy/10 pt-3">
            {help.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => openTour(item.startAt)}
                className="rep-press flex h-11 items-center justify-center gap-2 rounded-full bg-navy/[0.06] text-[13px] font-semibold text-navy hover:bg-navy/10"
              >
                <item.icon className="size-4" aria-hidden />
                {item.label}
              </button>
            ))}
          </div>
          <div className="mx-5 mt-2">
            <SignOutButton className="rep-press flex w-full items-center justify-center gap-2 rounded-full border border-navy/20 py-3 text-sm font-semibold text-navy hover:bg-navy hover:text-ivory">
              <LogOut className="size-4" aria-hidden />
              Sign out
            </SignOutButton>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-navy/45">
              <LockKeyhole className="size-3" aria-hidden />
              {viewer.preview ? "Local preview identity" : "Encrypted connection · auto-locks when idle"}
            </p>
          </div>
        </SheetContent>
      </Sheet>

      <Onboarding
        open={tourState.open}
        instant={tourState.instant}
        startAt={tourState.startAt}
        facts={tour.facts}
        idleMinutes={tour.idleMinutes}
        onClose={closeTour}
      />
    </div>
  );
}
