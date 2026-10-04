"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";
import { ChevronDown, Search, Trash2 } from "lucide-react";
import { fieldClass } from "@/components/rep/ui";
import type { ActionResult } from "@/lib/admin-types";
import { cn } from "@/lib/utils";

type Action = (formData: FormData) => Promise<ActionResult>;

const FAILED = "That didn't save. Check the fields and try again.";

// A form bound to a server action that tells the person what happened.
export function ActionForm({
  action,
  saved,
  className,
  children,
}: {
  action: Action;
  saved: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <form
      className={className}
      action={async (formData) => {
        const result = await action(formData);
        if (result.ok) toast.success(saved);
        else toast.error(result.message ?? FAILED);
      }}
    >
      {children}
    </form>
  );
}

export function SubmitButton({
  children,
  variant = "solid",
  className,
}: {
  children: React.ReactNode;
  variant?: "solid" | "quiet";
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        "rep-press inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:opacity-60",
        variant === "solid"
          ? "bg-navy text-ivory hover:bg-[#152a47]"
          : "border border-navy/15 bg-white text-navy hover:border-navy/40",
        className,
      )}
    >
      {pending ? "Saving…" : children}
    </button>
  );
}

function ConfirmButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rep-press inline-flex h-9 items-center rounded-full bg-[#962a22] px-3.5 text-xs font-semibold text-ivory hover:bg-[#7d231c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#962a22] disabled:opacity-60"
    >
      {pending ? "Working…" : label}
    </button>
  );
}

// Deleting takes two taps: the first arms the button, the second confirms.
export function DeleteButton({
  action,
  name,
  value,
  what,
  label = "Delete",
  confirm = "Yes, delete",
  done,
}: {
  action: Action;
  name: string;
  value: string;
  what: string;
  label?: string;
  confirm?: string;
  done?: string;
}) {
  const [armed, setArmed] = useState(false);
  return (
    <form
      className="flex items-center gap-2"
      action={async (formData) => {
        const result = await action(formData);
        setArmed(false);
        if (result.ok) toast.success(done ?? `Deleted ${what}`);
        else toast.error(result.message ?? "That didn't go through. Try again.");
      }}
    >
      <input type="hidden" name={name} value={value} />
      {armed ? (
        <>
          <ConfirmButton label={confirm} />
          <button
            type="button"
            onClick={() => setArmed(false)}
            className="h-9 rounded-full px-2.5 text-xs font-semibold text-navy/60 hover:text-navy focus-visible:outline-2 focus-visible:outline-navy"
          >
            Keep
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => setArmed(true)}
          className="rep-press inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold text-navy/50 hover:bg-[#f8e2df] hover:text-[#962a22] focus-visible:outline-2 focus-visible:outline-navy"
        >
          <Trash2 className="size-3.5" aria-hidden />
          {label}
          <span className="sr-only"> {what}</span>
        </button>
      )}
    </form>
  );
}

export function Field({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-navy/50">
        {label}
      </span>
      {children}
      {hint ? <span className="mt-1 block text-[11px] text-navy/45">{hint}</span> : null}
    </label>
  );
}

export const inputClass = fieldClass;

export function Toggle({
  name,
  label,
  defaultChecked,
}: {
  name: string;
  label: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-navy">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
      <span className="relative h-6 w-10 shrink-0 rounded-full bg-navy/15 transition-colors duration-300 after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform after:duration-300 peer-checked:bg-navy peer-checked:after:translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-navy peer-focus-visible:ring-offset-2" />
      {label}
    </label>
  );
}

export function SearchBox({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-navy/40"
        aria-hidden
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={label}
        aria-label={label}
        className={cn(fieldClass, "rounded-full pl-11")}
      />
    </div>
  );
}

// A row that reads as a summary and opens into its edit form.
export function EditDisclosure({
  summary,
  children,
  className,
  label = "Edit",
}: {
  summary: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  label?: string;
}) {
  return (
    <details
      className={cn(
        "group rounded-3xl border border-navy/[0.07] bg-card shadow-[0_1px_2px_rgba(11,31,58,0.04),0_16px_36px_-20px_rgba(11,31,58,0.2)]",
        className,
      )}
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-3xl p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy sm:p-5 [&::-webkit-details-marker]:hidden">
        <div className="min-w-0 flex-1">{summary}</div>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-navy/[0.06] px-3 py-1.5 text-xs font-semibold text-navy/70 transition-colors group-open:bg-navy group-open:text-ivory">
          <span className="group-open:hidden">{label}</span>
          <span className="hidden group-open:inline">Close</span>
          <ChevronDown
            className="size-3.5 transition-transform duration-300 group-open:rotate-180"
            aria-hidden
          />
        </span>
      </summary>
      <div className="border-t border-navy/[0.07] p-4 sm:p-5">{children}</div>
    </details>
  );
}

export function EmptyNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-3xl border border-dashed border-navy/15 px-5 py-10 text-center text-sm text-navy/55">
      {children}
    </p>
  );
}
