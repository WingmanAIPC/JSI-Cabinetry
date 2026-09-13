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
  const [viewIndex, setViewIndex] = useState(sourceUrl ? 1 : 0);
  if (!outputs[0]) return null;

  const frames = sourceUrl
    ? [
        { src: sourceUrl, label: "Before" },
        ...outputs.map((item) => ({
          src: item.url,
          label: `${item.styleName}${item.preview ? " · preview" : ""}`,
        })),
      ]
    : [];
  const fallback = outputs[sourceUrl ? Math.max(0, viewIndex - 1) : viewIndex];

  return (
    <div className="mt-8">
      {sourceUrl ? (
        <BeforeAfter
          frames={frames}
          index={viewIndex}
          onIndexChange={setViewIndex}
        />
      ) : (
        <div
          className="min-h-[52vh] bg-cover bg-center"
          style={{ backgroundImage: `url(${fallback?.url || outputs[0].url})` }}
        />
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-2 px-4">
        {outputs.map((item, index) => {
          const selected = sourceUrl
            ? viewIndex === index + 1
            : viewIndex === index;
          return (
            <button
              key={item.styleId || item.url}
              onClick={() => setViewIndex(sourceUrl ? index + 1 : index)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-[background-color,color,transform] duration-1000 ease-in-out hover:-translate-y-0.5 ${
                selected
                  ? "bg-navy text-ivory hover:bg-[#152a47] hover:text-ivory"
                  : "border border-navy/25 hover:border-navy hover:bg-navy hover:text-ivory"
              }`}
            >
              {item.styleName}
            </button>
          );
        })}
      </div>
    </div>
  );
}
