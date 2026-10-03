import Link from "next/link";
import { Logo } from "@/components/logo";

const columns = [
  {
    title: "Explore",
    links: [
      { href: "/collections", label: "Collections" },
      { href: "/visualizer", label: "Visualizer" },
      { href: "/inspiration", label: "Inspiration" },
      { href: "/why-jsi", label: "Why JSI" },
    ],
  },
  {
    title: "Dealers",
    links: [
      { href: "/find-a-dealer", label: "Find a dealer" },
      { href: "/become-a-dealer", label: "Become a dealer" },
      { href: "/contact", label: "Contact" },
      { href: "/rep", label: "Rep portal" },
      { href: "/admin", label: "Admin" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/careers", label: "Careers" },
      { href: "/assembly-videos", label: "Assembly videos" },
      { href: "/ada", label: "ADA accessibility" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-navy text-ivory">
      <div className="mx-auto grid max-w-[1600px] gap-10 px-6 py-16 md:grid-cols-5">
        <div className="md:col-span-2">
          <Logo inverted />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-ivory/70">
            High-end impression, without high-end cabinetry costs. All-wood
            construction, 5–7 day shipping, sold through independent dealers.
          </p>
          <p className="mt-6 text-sm text-ivory/70">
            485 Commerce Dr, Fall River, MA 02720
            <br />
            <a href="tel:8002390036" className="hover:text-white">
              800-239-0036
            </a>
            <br />
            <a
              href="mailto:CustomerService@JSICabinetry.com"
              className="hover:text-white"
            >
              CustomerService@JSICabinetry.com
            </a>
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-ivory/50">
              {column.title}
            </p>
            <ul className="mt-4 space-y-2">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-ivory/80 hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-ivory/10 px-6 py-4 text-center text-xs text-ivory/40">
        © {new Date().getFullYear()} JS International Inc. All rights reserved.
      </div>
    </footer>
  );
}
