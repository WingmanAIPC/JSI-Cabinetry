"use client";

import { useState } from "react";
import { LeadForm } from "@/components/lead-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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

export function DealerFinder({ dealers }: { dealers: Dealer[] }) {
  const [zip, setZip] = useState("");
  const [matches, setMatches] = useState<Dealer[] | null>(null);

  function search(event: React.FormEvent) {
    event.preventDefault();
    const compact = zip.replace(/\D/g, "");
    const found = dealers.filter((dealer) =>
      (dealer.zip_prefixes ?? []).some((prefix) => compact.startsWith(prefix)),
    );
    setMatches(found);
  }

  return (
    <div>
      <form onSubmit={search} className="mx-auto flex max-w-md gap-2">
        <Input
          value={zip}
          onChange={(e) => setZip(e.target.value)}
          placeholder="Enter ZIP"
          className="bg-white"
        />
        <Button type="submit" className="rounded-full bg-navy text-ivory">
          Find
        </Button>
      </form>
      {matches ? (
        <div className="mx-auto mt-10 max-w-xl space-y-4">
          {matches.length ? (
            matches.map((dealer) => (
              <div key={dealer.id} className="rounded-2xl bg-stone px-6 py-5">
                <p className="font-heading text-2xl">{dealer.name}</p>
                <p className="text-navy/70">
                  {dealer.city}, {dealer.state}
                  {dealer.region ? ` · ${dealer.region}` : ""}
                </p>
                {dealer.phone ? (
                  <a href={`tel:${dealer.phone}`} className="mt-2 inline-block text-sm">
                    {dealer.phone}
                  </a>
                ) : null}
              </div>
            ))
          ) : (
            <div>
              <p className="mb-6 text-center text-navy/70">
                We don’t have a dealer listed for that ZIP yet. Leave your
                details and we’ll match you.
              </p>
              <LeadForm type="homeowner" />
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
