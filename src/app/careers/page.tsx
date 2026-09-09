import type { Metadata } from "next";

export const metadata: Metadata = { title: "Careers" };

export default function CareersPage() {
  return (
    <article className="mx-auto max-w-2xl px-6 py-16 text-center">
      <h1 className="font-heading text-4xl">Careers</h1>
      <p className="mt-6 text-navy/75">
        Interested in JS International? Send a note to
        CustomerService@JSICabinetry.com with the role you have in mind.
      </p>
    </article>
  );
}
