import Link from "next/link";
import {
  ArrowRight,
  Inbox,
  KeyRound,
  Store,
  UserRoundPlus,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";
import { PageHeader, StatTile } from "@/components/rep/ui";
import type { AdminOverview } from "@/lib/admin-types";

function Action({
  href,
  icon: Icon,
  title,
  detail,
}: {
  href: string;
  icon: LucideIcon;
  title: string;
  detail: string;
}) {
  return (
    <Link
      href={href}
      className="rep-press group flex items-center gap-4 rounded-3xl bg-navy p-5 text-ivory shadow-[0_24px_50px_-26px_rgba(11,31,58,0.7)] hover:bg-[#152a47] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy sm:p-6"
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ivory text-navy">
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-heading text-xl leading-tight tracking-tight">{title}</span>
        <span className="mt-1 block text-sm leading-relaxed text-ivory/70">{detail}</span>
      </span>
      <ArrowRight
        className="size-5 shrink-0 text-ivory/50 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-ivory"
        aria-hidden
      />
    </Link>
  );
}

// The administrator's front page: the two things people come here to do most,
// then one tile per section showing whether it needs a look.
export function OverviewView({ overview }: { overview: AdminOverview }) {
  const { leads, people, dealers, renders } = overview;
  return (
    <>
      <PageHeader
        eyebrow="Site admin"
        title="Home"
        description="The public site and the rep portal, looked after from one place."
      />
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4">
        <Action
          href="/admin/access?add=1"
          icon={UserRoundPlus}
          title="Give someone portal access"
          detail="Add a rep or manager by email. They choose their own password."
        />
        <Action
          href="/admin/dealers?add=1"
          icon={Store}
          title="Add a dealer"
          detail="Put a dealer on Find a Dealer and send nearby leads their way."
        />
      </div>

      <h2 className="mb-3 mt-8 font-heading text-lg tracking-tight text-navy">At a glance</h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StatTile
          href="/admin/leads"
          icon={Inbox}
          label="Leads"
          value={String(leads.unassigned)}
          detail={
            leads.unassigned
              ? "waiting for a dealer"
              : `${leads.thisWeek} new this week, all assigned`
          }
          tone={leads.unassigned ? "warn" : "good"}
        />
        <StatTile
          href="/admin/access"
          icon={KeyRound}
          label="Portal access"
          value={overview.accessReady ? String(people.withAccess) : "—"}
          detail={
            !overview.accessReady
              ? "needs the service key"
              : people.waiting
                ? `${people.waiting} without access`
                : people.invited
                  ? `${people.invited} yet to sign in`
                  : "everyone has signed in"
          }
          tone={!overview.accessReady || people.waiting ? "warn" : "neutral"}
        />
        <StatTile
          href="/admin/dealers"
          icon={Store}
          label="Dealers"
          value={String(dealers.live)}
          detail={`of ${dealers.total} on Find a Dealer`}
        />
        <StatTile
          href="/admin/jobs"
          icon={WandSparkles}
          label="Visualizer"
          value={String(renders.total)}
          detail={renders.failed ? `${renders.failed} failed` : "recent sessions, none failed"}
          tone={renders.failed ? "warn" : "neutral"}
        />
      </div>
    </>
  );
}
