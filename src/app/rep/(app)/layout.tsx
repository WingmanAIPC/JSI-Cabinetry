import { IdleLock } from "@/components/rep/idle-lock";
import { RepShell } from "@/components/rep/shell";
import { getTourFacts, getViewer, listClaims, listLeads } from "@/lib/rep/data";
import { requireRep } from "@/lib/rep/session";
import { tourSeen } from "@/lib/rep/tour";
import { IDLE_LOCK_MINUTES } from "@/lib/security/policy";

// The shell only decorates. Access is decided in the data layer, which every
// page calls on every request — a layout does not re-run on client navigation.
export default async function RepAppLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRep();
  const [viewer, claims, leads, facts, seen] = await Promise.all([
    getViewer(),
    listClaims(),
    listLeads(),
    getTourFacts(),
    tourSeen(session),
  ]);

  return (
    <RepShell
      viewer={{
        name: viewer.name,
        email: viewer.email,
        title: viewer.title,
        territory: viewer.territory,
        states: viewer.states,
        role: viewer.role,
        preview: viewer.preview,
      }}
      counts={{
        leads: [...leads.live, ...leads.sample].filter((lead) => lead.status === "New").length,
        service: claims.filter((claim) => claim.status === "New").length,
      }}
      tour={{ facts, firstRun: !seen, idleMinutes: IDLE_LOCK_MINUTES }}
    >
      {children}
      <IdleLock minutes={IDLE_LOCK_MINUTES} />
    </RepShell>
  );
}
