"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Camera, X } from "lucide-react";
import { toast } from "sonner";
import { fileClaim } from "@/app/rep/(app)/actions";
import { ClaimCard } from "@/components/rep/rows";
import { Card, SectionHeading, chipClass, chipState, fieldClass } from "@/components/rep/ui";
import type { Claim } from "@/lib/rep/types";
import { cn } from "@/lib/utils";

const kinds: Claim["kind"][] = ["Freight damage", "Missing part", "Finish defect", "Warranty"];
const label = "text-xs font-semibold text-navy/65";
const MAX_PHOTOS = 6;

export function ClaimDesk({
  claims,
  accounts,
}: {
  claims: Claim[];
  accounts: { id: string; name: string }[];
}) {
  const [filed, setFiled] = useState<Claim[]>([]);
  const [kind, setKind] = useState<Claim["kind"]>("Freight damage");
  const [photos, setPhotos] = useState<{ name: string; url: string }[]>([]);
  const [pending, start] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const urls = useRef<string[]>([]);

  // Photo previews are local object URLs; release them when the desk unmounts.
  useEffect(() => {
    const created = urls.current;
    return () => created.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const all = [...filed, ...claims];
  const open = all.filter((claim) => claim.status !== "Resolved");
  const resolved = all.filter((claim) => claim.status === "Resolved");

  function addPhotos(event: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(event.target.files ?? [])
      .filter((file) => file.type.startsWith("image/"))
      .slice(0, MAX_PHOTOS - photos.length)
      .map((file) => {
        const url = URL.createObjectURL(file);
        urls.current.push(url);
        return { name: file.name, url };
      });
    setPhotos((current) => [...current, ...picked]);
    event.target.value = "";
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    start(async () => {
      const result = await fileClaim({
        accountId: String(data.get("accountId") ?? ""),
        kind,
        orderId: String(data.get("orderId") ?? ""),
        item: String(data.get("item") ?? ""),
        note: String(data.get("note") ?? ""),
        photos: photos.length,
      });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setFiled((current) => [result.data, ...current]);
      setPhotos([]);
      form.current?.reset();
      toast.success(`Claim ${result.data.id} filed`);
    });
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
      <div className="space-y-4 lg:col-span-7 lg:space-y-6">
        <Card>
          <SectionHeading title="Open claims" count={open.length} />
          <div className="space-y-2.5 p-4 pt-3">
            {open.map((claim) => (
              <ClaimCard key={claim.id} claim={claim} />
            ))}
            {open.length === 0 ? (
              <p className="px-1 pb-2 text-sm text-navy/55">Nothing open. Nice.</p>
            ) : null}
          </div>
        </Card>
        {resolved.length ? (
          <Card>
            <SectionHeading title="Recently resolved" count={resolved.length} />
            <div className="space-y-2.5 p-4 pt-3">
              {resolved.map((claim) => (
                <ClaimCard key={claim.id} claim={claim} />
              ))}
            </div>
          </Card>
        ) : null}
      </div>

      <Card id="new-claim" className="scroll-mt-24 self-start lg:col-span-5">
        <SectionHeading title="File a claim" />
        <p className="px-5 pt-1 text-xs text-navy/50">
          Standing at the dock? Snap the damage and send it before the driver leaves.
        </p>
        <form ref={form} onSubmit={submit} className="grid grid-cols-1 gap-4 p-5 pt-4">
          <div>
            <label htmlFor="claim-account" className={label}>
              Dealer
            </label>
            <select id="claim-account" name="accountId" required className={cn(fieldClass, "mt-1.5")}>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <p className={label}>What went wrong</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {kinds.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={kind === item}
                  onClick={() => setKind(item)}
                  className={cn(chipClass, "h-8 px-3 text-xs", chipState(kind === item))}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-5 gap-3">
            <div className="col-span-3">
              <label htmlFor="claim-item" className={label}>
                Cabinet or part
              </label>
              <input
                id="claim-item"
                name="item"
                required
                minLength={3}
                maxLength={120}
                placeholder="B24 base, left side panel"
                className={cn(fieldClass, "mt-1.5")}
              />
            </div>
            <div className="col-span-2">
              <label htmlFor="claim-order" className={label}>
                Order no.
              </label>
              <input
                id="claim-order"
                name="orderId"
                maxLength={12}
                placeholder="SO-12345"
                autoCapitalize="characters"
                className={cn(fieldClass, "mt-1.5")}
              />
            </div>
          </div>
          <div>
            <label htmlFor="claim-note" className={label}>
              Notes
            </label>
            <textarea
              id="claim-note"
              name="note"
              rows={3}
              maxLength={500}
              placeholder="What you see, and when the dealer needs the fix by."
              className={cn(fieldClass, "mt-1.5 resize-none")}
            />
          </div>
          <div>
            <p className={label}>Photos</p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {photos.map((photo) => (
                <span
                  key={photo.url}
                  className="relative block size-16 overflow-hidden rounded-xl ring-1 ring-navy/10"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.url} alt={photo.name} className="size-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setPhotos((current) => current.filter((item) => item !== photo))}
                    aria-label={`Remove ${photo.name}`}
                    className="absolute right-0.5 top-0.5 flex size-5 items-center justify-center rounded-full bg-navy/80 text-ivory"
                  >
                    <X className="size-3" aria-hidden />
                  </button>
                </span>
              ))}
              {photos.length < MAX_PHOTOS ? (
                <label className="flex size-16 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border border-dashed border-navy/25 text-[10px] font-semibold text-navy/60 transition-colors hover:border-navy/50 hover:text-navy">
                  <Camera className="size-5" aria-hidden />
                  Add
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={addPhotos}
                    className="sr-only"
                  />
                </label>
              ) : null}
            </div>
          </div>
          <button
            type="submit"
            disabled={pending}
            className="h-12 rounded-full bg-navy text-sm font-semibold tracking-wide text-ivory transition-colors hover:bg-[#152a47] disabled:opacity-50"
          >
            {pending ? "Filing…" : "File claim"}
          </button>
        </form>
      </Card>
    </div>
  );
}
