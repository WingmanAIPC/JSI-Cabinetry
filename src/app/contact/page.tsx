import type { Metadata } from "next";
import { LeadForm } from "@/components/lead-form";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <section className="mx-auto grid max-w-5xl gap-12 px-6 py-16 lg:grid-cols-2">
      <div>
        <h1 className="font-heading text-4xl md:text-5xl">Contact JSI</h1>
        <div className="mt-8 space-y-6 text-navy/75">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-navy/40">
              Headquarters
            </p>
            <p>485 Commerce Dr, Fall River, MA 02720</p>
            <p className="text-sm">(Showroom closed to the public)</p>
          </div>
          <div>
            <p>Chicago — 380 Veterans Parkway, Suite 100, Bolingbrook, IL</p>
            <p>Atlanta — 4175 Boulder Ridge Dr, Atlanta, GA</p>
            <p>Denver — 4725C Leyden St, Denver, CO</p>
          </div>
          <p>
            <a href="tel:8002390036">800-239-0036</a>
            <br />
            <a href="mailto:CustomerService@JSICabinetry.com">
              CustomerService@JSICabinetry.com
            </a>
          </p>
        </div>
      </div>
      <LeadForm type="contact" extraFields />
    </section>
  );
}
