import type { Metadata } from "next";
import {
  HomeHero,
  KpiTiles,
  MixCard,
  NeedsYou,
  QuickActions,
  RouteCard,
  ShipmentsCard,
  TeamBoard,
  UpNext,
} from "@/components/rep/home";
import { getOverview, getTeam, getViewer } from "@/lib/rep/data";
import { TERRITORY_TZ, clock } from "@/lib/rep/format";

export async function generateMetadata(): Promise<Metadata> {
  const viewer = await getViewer();
  return { title: viewer.role === "manager" ? "Team" : "Today" };
}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

// One route, two homes. A rep opens to their day; a manager opens to the team.
// Which one renders is decided by the session, never by the request.
export default async function HomePage() {
  const [overview, viewer, team] = await Promise.all([getOverview(), getViewer(), getTeam()]);
  const firstName = viewer.name?.split(" ")[0];
  const monthLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    timeZone: TERRITORY_TZ,
  }).format(new Date());
  const remaining = overview.stops.filter((stop) => !stop.done);

  if (team) {
    const summary = [
      `${team.ahead} of ${plural(team.reps.length, "rep")} ${team.ahead === 1 ? "is" : "are"} ahead of pace.`,
      remaining.length
        ? `${plural(remaining.length, "stop")} still to make across the team today.`
        : overview.stops.length
          ? "Every stop on today's routes is done."
          : "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div className="rep-stagger space-y-4 pt-4 lg:space-y-6 lg:pt-8">
        <HomeHero overview={overview} firstName={firstName} summary={summary} monthLabel={monthLabel} />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
          <TeamBoard team={team} className="lg:col-span-7" />
          <NeedsYou
            overview={overview}
            title="Needs a decision"
            showRep
            className="self-start lg:col-span-5"
          />
        </div>
        <KpiTiles overview={overview} className="lg:grid-cols-4" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
          <ShipmentsCard overview={overview} className="lg:col-span-7" />
          <MixCard overview={overview} className="lg:col-span-5" />
        </div>
        <RouteCard stops={overview.stops} showRep />
      </div>
    );
  }

  const next = remaining[0];
  const summary = next
    ? `${plural(remaining.length, "stop")} left today. Next up: ${next.accountName} at ${clock(next.time)}.`
    : overview.stops.length
      ? "Every stop on today's route is done."
      : "No stops on the route today.";

  return (
    <div className="rep-stagger space-y-4 pt-4 lg:space-y-6 lg:pt-8">
      <HomeHero overview={overview} firstName={firstName} summary={summary} monthLabel={monthLabel} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
        <UpNext stops={overview.stops} className="lg:col-span-7" />
        <NeedsYou overview={overview} title="Needs you" className="self-start lg:col-span-5" />
      </div>
      <QuickActions />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
        <RouteCard stops={overview.stops} className="lg:col-span-7" />
        <KpiTiles overview={overview} className="self-start lg:col-span-5" />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
        <ShipmentsCard overview={overview} className="lg:col-span-7" />
        <MixCard overview={overview} className="self-start lg:col-span-5" />
      </div>
    </div>
  );
}
