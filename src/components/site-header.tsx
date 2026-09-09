"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const links = [
  { href: "/collections", label: "Collections" },
  { href: "/visualizer", label: "Visualizer" },
  { href: "/inspiration", label: "Inspiration" },
  { href: "/why-jsi", label: "Why JSI" },
  { href: "/find-a-dealer", label: "Find a dealer" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [compact, setCompact] = useState(false);
  const home = pathname === "/";
  const visualizerLanding =
    pathname === "/visualizer" && !searchParams.get("go") && !searchParams.get("style");
  const overlay = home || visualizerLanding;
  const overHero = overlay && !compact;

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "z-50 transition-all duration-300",
        overlay ? "fixed inset-x-0 top-0" : "sticky top-0",
        overHero
          ? "bg-transparent py-4"
          : compact
            ? "border-b border-navy/10 bg-white/85 py-2 backdrop-blur-xl"
            : "bg-white/75 py-3 backdrop-blur-md",
      )}
    >
      <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 sm:px-6">
        <Logo inverted={overHero} />
        <nav className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-[13px] font-semibold tracking-wide transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                overHero
                  ? "text-ivory/90 hover:text-white"
                  : "text-navy hover:text-navy/55",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/become-a-dealer"
            className={cn(
              "text-[13px] font-semibold transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
              overHero
                ? "text-ivory/75 hover:text-ivory"
                : "text-navy/80 hover:text-navy",
            )}
          >
            Become a dealer
          </Link>
          <Button
            asChild
            className={cn(
              "rounded-full px-4",
              overHero &&
                "bg-ivory text-navy shadow-none hover:bg-white hover:text-navy",
            )}
          >
            <Link href="/visualizer">See your kitchen</Link>
          </Button>
        </div>
        <Sheet>
          <SheetTrigger
            className={cn(
              "inline-flex size-9 items-center justify-center rounded-full border md:hidden",
              overHero ? "border-ivory/35" : "border-navy/15",
            )}
            aria-label="Open menu"
          >
            <Menu className={cn("size-4", overHero ? "text-ivory" : "text-navy")} />
          </SheetTrigger>
          <SheetContent side="right" className="bg-ivory">
            <SheetHeader>
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <Logo />
            </SheetHeader>
            <div className="mt-8 flex flex-col gap-4 px-4">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="font-heading text-2xl text-navy"
                >
                  {link.label}
                </Link>
              ))}
              <Link href="/become-a-dealer" className="pt-4 text-navy/70">
                Become a dealer
              </Link>
              <Button asChild className="mt-2 rounded-full">
                <Link href="/visualizer">See your kitchen</Link>
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
