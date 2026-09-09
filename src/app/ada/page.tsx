import type { Metadata } from "next";

export const metadata: Metadata = { title: "ADA Accessibility" };

export default function AdaPage() {
  return (
    <article className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="font-heading text-4xl">Accessibility</h1>
      <p className="mt-6 text-navy/75">
        We aim to make this site usable with keyboards, screen readers, and
        modern browsers. If you encounter a barrier, email
        CustomerService@JSICabinetry.com. ADA cabinet configurations are
        available through your dealer.
      </p>
    </article>
  );
}
