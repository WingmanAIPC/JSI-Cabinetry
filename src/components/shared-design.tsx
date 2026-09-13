"use client";

import { useState } from "react";
import { BeforeAfter } from "@/components/before-after";

type Output = {
  styleId?: string;
  styleName: string;
  url: string;
  preview?: boolean;
};

export function SharedDesign({
  sourceUrl,
  outputs,
}: {
  sourceUrl: string | null;
  outputs: Output[];
}) {
  const [active, setActive] = useState(0);
  const output = outputs[active];
  if (!output) return null;

  return (
    <div className="mt-8">
      {sourceUrl ? (
        <BeforeAfter
          key={output.url}
          before={sourceUrl}
          after={output.url}
          afterLabel={`${output.styleName}${output.preview ? " · preview" : ""}`}
        />
      ) : (
        <div
          className="min-h-[52vh] bg-cover bg-center"
          style={{ backgroundImage: `url(${output.url})` }}
        />
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-2 px-4">
        {outputs.map((item, index) => (
          <button
            key={item.styleId || item.url}
            onClick={() => setActive(index)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-[background-color,color,transform] duration-1000 ease-in-out hover:-translate-y-0.5 ${
              index === active
                ? "bg-navy text-ivory hover:bg-[#152a47] hover:text-ivory"
                : "border border-navy/25 hover:border-navy hover:bg-navy hover:text-ivory"
            }`}
          >
            {item.styleName}
          </button>
        ))}
      </div>
    </div>
  );
}
