"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { deleteGalleryItem, saveGalleryItem } from "@/app/admin/actions";
import {
  ActionForm,
  DeleteButton,
  EmptyNote,
  Field,
  SubmitButton,
  Toggle,
  inputClass,
} from "@/components/admin/forms";
import { Card, PageHeader, TonePill, chipClass, chipState } from "@/components/rep/ui";
import type { AdminGalleryItem } from "@/lib/admin-types";
import { cn } from "@/lib/utils";

const rooms = [
  { value: "kitchen", label: "Kitchen" },
  { value: "cabinet", label: "Cabinet" },
  { value: "vanity", label: "Vanity" },
];

const filters = [
  { id: "all", label: "All", test: () => true },
  { id: "kitchen", label: "Kitchens", test: (item: AdminGalleryItem) => item.roomType === "kitchen" },
  { id: "cabinet", label: "Cabinets", test: (item: AdminGalleryItem) => item.roomType === "cabinet" },
  { id: "vanity", label: "Vanities", test: (item: AdminGalleryItem) => item.roomType === "vanity" },
  { id: "hidden", label: "Hidden", test: (item: AdminGalleryItem) => !item.published },
] as const;

function roomLabel(value: string) {
  return rooms.find((room) => room.value === value)?.label ?? value;
}

function GalleryFields({ item }: { item?: AdminGalleryItem }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Field label="Title" className="col-span-2">
        <input name="title" defaultValue={item?.title} required className={inputClass} />
      </Field>
      <Field label="Photo" hint="Path or address of the image." className="col-span-2">
        <input
          name="image"
          defaultValue={item?.image}
          required
          placeholder="/images/gallery/…"
          className={inputClass}
        />
      </Field>
      <Field label="Room">
        <select name="roomType" defaultValue={item?.roomType ?? "kitchen"} className={inputClass}>
          {rooms.map((room) => (
            <option key={room.value} value={room.value}>
              {room.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Position" hint="Lower numbers show first.">
        <input
          name="sortOrder"
          type="number"
          defaultValue={item?.sortOrder ?? 0}
          className={inputClass}
        />
      </Field>
      <Field label="Caption" className="col-span-2">
        <input name="caption" defaultValue={item?.caption ?? ""} className={inputClass} />
      </Field>
    </div>
  );
}

function GalleryCard({ item }: { item: AdminGalleryItem }) {
  const [editing, setEditing] = useState(false);
  return (
    <Card className="overflow-hidden">
      <div
        role="img"
        aria-label={item.title}
        className={cn("aspect-[4/3] bg-stone bg-cover bg-center", !item.published && "opacity-50")}
        style={{ backgroundImage: `url(${JSON.stringify(item.image)})` }}
      />
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-navy">{item.title}</p>
            {item.caption ? (
              <p className="mt-0.5 truncate text-xs text-navy/55">{item.caption}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => setEditing((value) => !value)}
            aria-expanded={editing}
            className={cn(
              "rep-press shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy",
              editing ? "bg-navy text-ivory" : "bg-navy/[0.06] text-navy/70 hover:bg-navy/10",
            )}
          >
            {editing ? "Close" : "Edit"}
          </button>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <TonePill tone="neutral" icon={false}>
            {roomLabel(item.roomType)}
          </TonePill>
          <TonePill tone={item.published ? "good" : "neutral"}>
            {item.published ? "Published" : "Hidden"}
          </TonePill>
        </div>
        {editing ? (
          <div className="rep-rise mt-4 border-t border-navy/[0.07] pt-4">
            <ActionForm action={saveGalleryItem} saved={`Saved ${item.title}`}>
              <input type="hidden" name="id" value={item.id} />
              <GalleryFields item={item} />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <Toggle name="published" label="Published" defaultChecked={item.published} />
                <SubmitButton>Save</SubmitButton>
              </div>
            </ActionForm>
            <div className="mt-3 border-t border-navy/[0.07] pt-3">
              <DeleteButton action={deleteGalleryItem} name="id" value={item.id} what={item.title} />
            </div>
          </div>
        ) : null}
      </div>
    </Card>
  );
}

export function GalleryView({ items }: { items: AdminGalleryItem[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("all");
  const [adding, setAdding] = useState(false);
  const test = filters.find((item) => item.id === filter)?.test ?? (() => true);
  const visible = items.filter(test);
  const live = items.filter((item) => item.published).length;

  return (
    <>
      <PageHeader
        eyebrow="Public site"
        title="Gallery"
        description={`${live} of ${items.length} photos are published on Inspiration, in the order set here.`}
      >
        <button
          type="button"
          onClick={() => setAdding((value) => !value)}
          aria-expanded={adding}
          className="rep-press inline-flex h-11 items-center gap-2 rounded-full bg-navy px-5 text-sm font-semibold text-ivory hover:bg-[#152a47] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          {adding ? <X className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
          {adding ? "Close" : "Add photo"}
        </button>
      </PageHeader>

      {adding ? (
        <Card className="rep-rise mb-4 max-w-xl p-5 lg:mb-6">
          <h2 className="font-heading text-lg tracking-tight text-navy">New photo</h2>
          <ActionForm action={saveGalleryItem} saved="Photo added" className="mt-4">
            <GalleryFields />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <Toggle name="published" label="Published" defaultChecked />
              <SubmitButton>Add photo</SubmitButton>
            </div>
          </ActionForm>
        </Card>
      ) : null}

      <div>
        <div className="rep-scroll-x -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={cn(chipClass, "rep-press", chipState(filter === item.id))}
            >
              {item.label}
              <span className="text-[11px] opacity-60">{items.filter(item.test).length}</span>
            </button>
          ))}
        </div>

        {visible.length ? (
          <ul className="mt-4 grid grid-cols-1 items-start gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
            {visible.map((item, index) => (
              <li
                key={item.id}
                className="rep-rise"
                style={{ "--i": Math.min(index, 8) } as React.CSSProperties}
              >
                <GalleryCard item={item} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4">
            <EmptyNote>
              {items.length ? "No photos match that filter." : "The gallery is empty. Add the first photo."}
            </EmptyNote>
          </div>
        )}
      </div>
    </>
  );
}
