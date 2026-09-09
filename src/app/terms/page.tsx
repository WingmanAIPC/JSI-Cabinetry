import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="font-heading text-4xl">Terms of Use</h1>
      <p className="mt-6 text-navy/75">
        This website is provided by JS International Inc. for product
        information and dealer inquiries. Visualizer images are illustrative,
        not construction documents. Cabinetry is sold through authorized
        dealers; published pages are not an offer to sell at a stated price.
      </p>
    </article>
  );
}
