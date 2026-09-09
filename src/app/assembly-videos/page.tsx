import type { Metadata } from "next";

export const metadata: Metadata = { title: "Assembly videos" };

export default function AssemblyPage() {
  return (
    <article className="mx-auto max-w-2xl px-6 py-16 text-center">
      <h1 className="font-heading text-4xl">Assembly videos</h1>
      <p className="mt-6 text-navy/75">
        RTA assembly guides will live here. Until this library is populated,
        ask your dealer or call 800-239-0036.
      </p>
    </article>
  );
}
