import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="font-heading text-4xl">Privacy Policy</h1>
      <p className="mt-6 text-navy/75">
        JS International Inc. collects contact details you submit through this
        site — including visualizer leads — to connect you with dealers and
        improve our products. We do not sell customer lists. Kitchen photos you
        upload are used to generate design previews and may be stored with your
        inquiry. Contact support@jsicabinetry.com with privacy requests.
      </p>
    </article>
  );
}
