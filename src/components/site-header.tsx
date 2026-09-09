"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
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
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        compact
          ? "bg-ivory/80 backdrop-blur-xl border-b border-navy/10 py-2"
          : "bg-ivory/40 backdrop-blur-md py-3"
      }`}
    >
      <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[13px] font-semibold tracking-wide text-navy transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-brass"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/become-a-dealer"
            className="text-[13px] font-semibold text-navy/80 transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-navy"
          >
            Become a dealer
          </Link>
          <Button asChild className="rounded-full px-4">
            <Link href="/visualizer">See your kitchen</Link>
          </Button>
        </div>
        <Sheet>
          <SheetTrigger
            className="inline-flex size-9 items-center justify-center rounded-full border border-navy/15 md:hidden"
            aria-label="Open menu"
          >
            <Menu className="size-4 text-navy" />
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
