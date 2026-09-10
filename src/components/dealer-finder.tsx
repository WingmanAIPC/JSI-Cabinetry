"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { rankDealersByZip } from "@/lib/dealer-match";

type Dealer = {
  id: string;
  name: string;
  city: string;
  state: string;
  region?: string | null;
  phone: string | null;
  email: string | null;
  zip_prefixes: string[] | null;
};

const HQ = {
  name: "JSI Customer Service",
  address: "485 Commerce Dr, Fall River, MA 02720",
  phone: "800-239-0036",
  phoneHref: "tel:8002390036",
  email: "CustomerService@JSICabinetry.com",
};

export function DealerFinder({ dealers }: { dealers: Dealer[] }) {
  const [zip, setZip] = useState("");
  const [closest, setClosest] = useState<Dealer | null>(null);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function search(event: React.FormEvent) {
    event.preventDefault();
    const compact = zip.replace(/\D/g, "");
    if (compact.length < 5) {
      setError("Enter a 5-digit ZIP code.");
      setSearched(false);
      setClosest(null);
      return;
    }
    setError(null);
    setClosest(rankDealersByZip(dealers, compact)[0] ?? null);
    setSearched(true);
  }

  return (
    <div>
      <form onSubmit={search} className="mx-auto max-w-md">
        <label htmlFor="dealer-zip" className="sr-only">
          Enter your ZIP code
        </label>
        <div className="flex gap-2">
          <Input
            id="dealer-zip"
            value={zip}
            onChange={(e) => setZip(e.target.value)}
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="Enter your ZIP code"
            className="bg-white"
          />
          <Button type="submit" className="rounded-full px-5">
            Find
          </Button>
        </div>
        {error ? (
          <p className="mt-3 text-center text-sm text-destructive">{error}</p>
        ) : null}
      </form>
      {searched ? (
        <div className="mx-auto mt-10 max-w-xl space-y-4">
          {closest ? (
            <div className="rounded-2xl bg-stone px-6 py-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-navy/45">
                Closest
              </p>
              <p className="mt-2 font-heading text-2xl">{closest.name}</p>
              <p className="text-navy/70">
                {closest.city.trim()}, {closest.state.trim()}
                {closest.region ? ` · ${closest.region}` : ""}
              </p>
              {closest.phone ? (
                <a
                  href={`tel:${closest.phone.replace(/\D/g, "")}`}
                  className="mt-3 block text-sm font-medium"
                >
                  {closest.phone}
                </a>
              ) : null}
              {closest.email ? (
                <a
                  href={`mailto:${closest.email}`}
                  className="block text-sm font-medium"
                >
                  {closest.email}
                </a>
              ) : null}
            </div>
          ) : null}
          <div className="rounded-2xl border border-navy/10 bg-white px-6 py-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-navy/45">
              Backup
            </p>
            <p className="mt-2 font-heading text-2xl">{HQ.name}</p>
            <p className="text-navy/70">{HQ.address}</p>
            <a href={HQ.phoneHref} className="mt-3 block text-sm font-medium">
              {HQ.phone}
            </a>
            <a href={`mailto:${HQ.email}`} className="block text-sm font-medium">
              {HQ.email}
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}
