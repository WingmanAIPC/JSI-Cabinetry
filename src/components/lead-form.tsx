"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function LeadForm({
  type,
  sessionId,
  extraFields = false,
}: {
  type: "homeowner" | "dealer_inquiry" | "contact";
  sessionId?: string;
  extraFields?: boolean;
}) {
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">(
    "idle",
  );

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("saving");
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, type, sessionId }),
    });
    setStatus(res.ok ? "done" : "error");
  }

  if (status === "done") {
    return (
      <p className="rounded-2xl bg-stone px-6 py-8 text-center text-navy">
        Thank you. A JSI team member — or a nearby dealer — will be in touch.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="firstName">First name</Label>
          <Input id="firstName" name="firstName" required className="mt-1.5 bg-white" />
        </div>
        <div>
          <Label htmlFor="lastName">Last name</Label>
          <Input id="lastName" name="lastName" required className="mt-1.5 bg-white" />
        </div>
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required className="mt-1.5 bg-white" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" className="mt-1.5 bg-white" />
        </div>
        <div>
          <Label htmlFor="zip">{sessionId ? "ZIP (routes you to a dealer)" : "ZIP"}</Label>
          <Input id="zip" name="zip" className="mt-1.5 bg-white" />
        </div>
      </div>
      {extraFields ? (
        <>
          <div>
            <Label htmlFor="company">Company</Label>
            <Input id="company" name="company" className="mt-1.5 bg-white" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="city">City</Label>
              <Input id="city" name="city" className="mt-1.5 bg-white" />
            </div>
            <div>
              <Label htmlFor="state">State</Label>
              <Input id="state" name="state" className="mt-1.5 bg-white" />
            </div>
          </div>
        </>
      ) : null}
      <div>
        <Label htmlFor="message">Comments</Label>
        <Textarea id="message" name="message" rows={4} className="mt-1.5 bg-white" />
      </div>
      <Button
        type="submit"
        disabled={status === "saving"}
        className="rounded-full"
      >
        {status === "saving"
          ? "Sending…"
          : sessionId
            ? "Send this kitchen to a dealer"
            : "Send"}
      </Button>
      {status === "error" ? (
        <p className="text-sm text-destructive">Something went wrong. Try again.</p>
      ) : null}
    </form>
  );
}
