"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { saveStyle } from "@/app/admin/actions";
import {
  ActionForm,
  EditDisclosure,
  EmptyNote,
  Field,
  SearchBox,
  SubmitButton,
  Toggle,
  inputClass,
} from "@/components/admin/forms";
import { PageHeader, TonePill, chipClass, chipState } from "@/components/rep/ui";
import type { AdminStyle } from "@/lib/admin-types";
import { cn } from "@/lib/utils";

const filters = [
  { id: "all", label: "All", test: () => true },
  { id: "live", label: "Published", test: (style: AdminStyle) => style.published },
  { id: "hidden", label: "Hidden", test: (style: AdminStyle) => !style.published },
  { id: "featured", label: "Featured", test: (style: AdminStyle) => style.featured },
] as const;

export function CatalogView({ styles }: { styles: AdminStyle[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("all");

  const needle = query.trim().toLowerCase();
  const test = filters.find((item) => item.id === filter)?.test ?? (() => true);
  const visible = styles.filter(
    (style) =>
      test(style) &&
      (!needle ||
        `${style.name} ${style.finish} ${style.series ?? ""}`.toLowerCase().includes(needle)),
  );
  const live = styles.filter((style) => style.published).length;

  return (
    <>
      <PageHeader
        eyebrow="Public site"
        title="Catalog"
        description={`${live} of ${styles.length} door styles are published on Collections. Edit the copy, swap the photos, or feature a style.`}
      />
      <div>
        <SearchBox value={query} onChange={setQuery} label="Search styles and finishes" />
        <div className="rep-scroll-x -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={cn(chipClass, "rep-press", chipState(filter === item.id))}
            >
              {item.label}
              <span className="text-[11px] opacity-60">{styles.filter(item.test).length}</span>
            </button>
          ))}
        </div>

        {visible.length ? (
          <ul className="mt-4 grid grid-cols-1 items-start gap-3 lg:grid-cols-2 lg:gap-4">
            {visible.map((style, index) => (
              <li
                key={style.id}
                className="rep-rise"
                style={{ "--i": Math.min(index, 8) } as React.CSSProperties}
              >
                <EditDisclosure
                  summary={
                    <div className="flex items-center gap-3.5">
                      <span
                        role="img"
                        aria-label={`${style.name} door`}
                        className="block aspect-[3/4] w-12 shrink-0 rounded-xl bg-stone bg-cover bg-center ring-1 ring-navy/10"
                        style={
                          style.doorImage
                            ? { backgroundImage: `url(${JSON.stringify(style.doorImage)})` }
                            : undefined
                        }
                      />
                      <div className="min-w-0">
                        <p className="truncate font-heading text-lg leading-tight tracking-tight text-navy">
                          {style.name}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-navy/55">
                          {[style.series, style.finish].filter(Boolean).join(" · ")}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <TonePill tone={style.published ? "good" : "neutral"}>
                            {style.published ? "Published" : "Hidden"}
                          </TonePill>
                          {style.featured ? (
                            <TonePill tone="info" icon={Star}>
                              Featured
                            </TonePill>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  }
                >
                  <ActionForm action={saveStyle} saved={`Saved ${style.name}`}>
                    <input type="hidden" name="id" value={style.id} />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Field label="Name" className="sm:col-span-2">
                        <input name="name" defaultValue={style.name} required className={inputClass} />
                      </Field>
                      <Field label="Finish">
                        <input name="finish" defaultValue={style.finish} className={inputClass} />
                      </Field>
                      <Field label="Overlay">
                        <input name="overlay" defaultValue={style.overlay} className={inputClass} />
                      </Field>
                      <Field label="Description" className="sm:col-span-2">
                        <textarea
                          name="description"
                          defaultValue={style.description}
                          rows={3}
                          className={inputClass}
                        />
                      </Field>
                      <Field label="Room photo" hint="Path or address of the wide kitchen shot.">
                        <input
                          name="heroImage"
                          defaultValue={style.heroImage ?? ""}
                          className={inputClass}
                        />
                      </Field>
                      <Field label="Door photo" hint="Path or address of the single door.">
                        <input
                          name="doorImage"
                          defaultValue={style.doorImage ?? ""}
                          className={inputClass}
                        />
                      </Field>
                    </div>
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
                      <div className="flex flex-wrap gap-x-5 gap-y-3">
                        <Toggle name="published" label="Published" defaultChecked={style.published} />
                        <Toggle name="featured" label="Featured" defaultChecked={style.featured} />
                      </div>
                      <SubmitButton>Save</SubmitButton>
                    </div>
                  </ActionForm>
                </EditDisclosure>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4">
            <EmptyNote>
              {styles.length ? "No styles match that search." : "The catalog is empty."}
            </EmptyNote>
          </div>
        )}
      </div>
    </>
  );
}
