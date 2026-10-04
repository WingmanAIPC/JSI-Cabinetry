"use client";

import { useState } from "react";
import { KeyRound, Plus, X } from "lucide-react";
import { grantPortalAccess, revokePortalAccess } from "@/app/admin/actions";
import {
  ActionForm,
  DeleteButton,
  EditDisclosure,
  EmptyNote,
  Field,
  SubmitButton,
  inputClass,
} from "@/components/admin/forms";
import { Card, PageHeader, TonePill, chipClass, chipState } from "@/components/rep/ui";
import type { AdminBook, AdminPerson } from "@/lib/admin-types";
import type { Tone } from "@/lib/rep/types";
import { cn } from "@/lib/utils";

const filters = [
  { id: "all", label: "Everyone", test: () => true },
  {
    id: "invited",
    label: "Not signed in yet",
    test: (person: AdminPerson) => person.invited && person.access !== "none",
  },
  { id: "rep", label: "Reps", test: (person: AdminPerson) => person.access === "rep" },
  {
    id: "manager",
    label: "Managers",
    test: (person: AdminPerson) => person.access === "manager" || person.access === "site-admin",
  },
  { id: "none", label: "No access", test: (person: AdminPerson) => person.access === "none" },
] as const;

function accessPill(person: AdminPerson): { label: string; tone: Tone } {
  if (person.access === "rep") return { label: `Rep · ${person.territory ?? "No territory"}`, tone: "info" };
  if (person.access === "manager") return { label: "Manager · all territories", tone: "info" };
  if (person.access === "site-admin") return { label: "Site admin", tone: "neutral" };
  return { label: "No access", tone: "warn" };
}

// Role and territory travel together: a rep works one book, a manager sees all.
function AccessFields({ person, books }: { person?: AdminPerson; books: AdminBook[] }) {
  const [role, setRole] = useState<"rep" | "manager">(
    person?.access === "manager" ? "manager" : "rep",
  );
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {person ? (
        <input type="hidden" name="email" value={person.email} />
      ) : (
        <Field label="Work email" className="sm:col-span-2">
          <input
            name="email"
            type="email"
            required
            maxLength={254}
            autoCapitalize="none"
            spellCheck={false}
            placeholder="name@company.com"
            className={inputClass}
          />
        </Field>
      )}
      <Field label="Name" hint="Shown in their greeting." className="sm:col-span-2">
        <input name="name" defaultValue={person?.name ?? ""} maxLength={60} className={inputClass} />
      </Field>
      <fieldset className="sm:col-span-2">
        <legend className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-navy/50">
          Access
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { value: "rep", title: "Rep", detail: "One territory" },
              { value: "manager", title: "Manager", detail: "Every territory" },
            ] as const
          ).map((option) => (
            <label
              key={option.value}
              className={cn(
                "rep-press cursor-pointer rounded-2xl border px-4 py-3 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-navy/10",
                role === option.value
                  ? "border-navy bg-navy text-ivory"
                  : "border-navy/15 bg-white text-navy hover:border-navy/35",
              )}
            >
              <input
                type="radio"
                name="role"
                value={option.value}
                checked={role === option.value}
                onChange={() => setRole(option.value)}
                className="sr-only"
              />
              <span className="block text-sm font-semibold">{option.title}</span>
              <span className={cn("block text-xs", role === option.value ? "text-ivory/65" : "text-navy/55")}>
                {option.detail}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {role === "rep" ? (
        <Field label="Territory" className="sm:col-span-2">
          <select
            name="repId"
            defaultValue={person?.repId ?? ""}
            required
            className={inputClass}
          >
            <option value="" disabled>
              Choose a territory
            </option>
            {books.map((book) => (
              <option key={book.repId} value={book.repId}>
                {book.territory}
              </option>
            ))}
          </select>
        </Field>
      ) : null}
    </div>
  );
}

const steps = [
  "You add their work email here and choose what they can see.",
  "They open the portal's sign-in page, enter that email, leave the password blank and press Sign in.",
  "A one-time code goes to their inbox. Entering it lets them create their own password and opens the portal.",
];

export function AccessView({
  people,
  books,
  ready,
  initialAdding = false,
}: {
  people: AdminPerson[];
  books: AdminBook[];
  ready: boolean;
  initialAdding?: boolean;
}) {
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("all");
  const [adding, setAdding] = useState(initialAdding);
  const test = filters.find((item) => item.id === filter)?.test ?? (() => true);
  const visible = people.filter(test);
  const withAccess = people.filter((person) => person.access !== "none").length;

  return (
    <>
      <PageHeader
        eyebrow="Rep portal"
        title="Portal access"
        description={`${withAccess} ${withAccess === 1 ? "person" : "people"} can sign in to the rep portal. Add someone by their work email; they choose their own password the first time they sign in.`}
      >
        <button
          type="button"
          onClick={() => setAdding((value) => !value)}
          aria-expanded={adding}
          className="rep-press inline-flex h-11 items-center gap-2 rounded-full bg-navy px-5 text-sm font-semibold text-ivory hover:bg-[#152a47] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          {adding ? <X className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
          {adding ? "Close" : "Add a person"}
        </button>
      </PageHeader>

      {ready ? null : (
        <p className="mb-4 flex items-start gap-3 rounded-3xl border border-dashed border-navy/20 bg-white/60 px-5 py-4 text-sm leading-relaxed text-navy/70 lg:mb-6">
          <KeyRound className="mt-0.5 size-4 shrink-0 text-navy/50" aria-hidden />
          Accounts can&apos;t be listed or added from this server yet. It needs the Supabase service
          role key (SUPABASE_SERVICE_ROLE_KEY) in its environment.
        </p>
      )}

      {adding ? (
        <Card className="rep-rise mb-4 grid grid-cols-1 gap-6 p-5 lg:mb-6 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:p-7">
          <div>
            <h2 className="font-heading text-lg tracking-tight text-navy">Give someone access</h2>
            <ActionForm
              action={grantPortalAccess}
              saved="Access given. They can set a password from the sign-in page."
              className="mt-4"
            >
              <AccessFields books={books} />
              <div className="mt-5 flex justify-end">
                <SubmitButton>Give access</SubmitButton>
              </div>
            </ActionForm>
          </div>
          <div className="rounded-2xl bg-navy/[0.04] p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-navy/50">
              What happens next
            </p>
            <ol className="mt-3 space-y-3">
              {steps.map((step, index) => (
                <li key={step} className="flex items-start gap-3 text-sm leading-relaxed text-navy/75">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-navy text-[11px] font-semibold text-ivory">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <p className="mt-4 text-xs leading-relaxed text-navy/55">
              No password is ever sent or chosen for them, and nobody can claim the account
              without access to that inbox.
            </p>
          </div>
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
              <span className="text-[11px] opacity-60">{people.filter(item.test).length}</span>
            </button>
          ))}
        </div>

        {visible.length ? (
          <ul className="mt-4 grid grid-cols-1 items-start gap-3 lg:grid-cols-2 lg:gap-4">
            {visible.map((person, index) => {
              const pill = accessPill(person);
              return (
                <li
                  key={person.id}
                  className="rep-rise"
                  style={{ "--i": Math.min(index, 8) } as React.CSSProperties}
                >
                  <EditDisclosure
                    label={person.access === "none" ? "Approve" : "Edit"}
                    summary={
                      <>
                        <p className="truncate font-heading text-lg leading-tight tracking-tight text-navy">
                          {person.name ?? person.email}
                        </p>
                        {person.name ? (
                          <p className="mt-0.5 truncate text-xs text-navy/55">{person.email}</p>
                        ) : null}
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                          <TonePill tone={pill.tone} icon={false}>
                            {pill.label}
                          </TonePill>
                          {person.invited ? (
                            <TonePill tone="warn">Hasn&apos;t signed in yet</TonePill>
                          ) : (
                            <span className="text-[11px] text-navy/55">
                              Last signed in {person.lastSignIn?.toLowerCase()}
                            </span>
                          )}
                        </div>
                      </>
                    }
                  >
                    {person.access === "site-admin" ? (
                      <p className="mb-4 rounded-2xl bg-navy/[0.04] px-4 py-3 text-sm leading-relaxed text-navy/70">
                        Site administrators already see every territory in the portal. Saving
                        below gives this person a role of their own as well.
                      </p>
                    ) : null}
                    <ActionForm
                      action={grantPortalAccess}
                      saved={`Saved access for ${person.name ?? person.email}`}
                    >
                      <AccessFields person={person} books={books} />
                      <div className="mt-5 flex justify-end">
                        <SubmitButton>
                          {person.access === "none" ? "Give access" : "Save"}
                        </SubmitButton>
                      </div>
                    </ActionForm>
                    {person.access === "rep" || person.access === "manager" ? (
                      <div className="mt-4 border-t border-navy/[0.07] pt-3">
                        <DeleteButton
                          action={revokePortalAccess}
                          name="id"
                          value={person.id}
                          what={`access for ${person.name ?? person.email}`}
                          label="Remove access"
                          confirm="Yes, remove"
                          done={`Removed access for ${person.name ?? person.email}`}
                        />
                      </div>
                    ) : null}
                  </EditDisclosure>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-4">
            <EmptyNote>
              {people.length
                ? "Nobody matches that filter."
                : ready
                  ? "Nobody has an account yet. Add the first person."
                  : "People will be listed here once the server can reach the account list."}
            </EmptyNote>
          </div>
        )}
      </div>
    </>
  );
}
