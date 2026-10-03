import { IdleLock } from "@/components/rep/idle-lock";
import { RepShell } from "@/components/rep/shell";
import { getViewer, listClaims, listLeads } from "@/lib/rep/data";
import { IDLE_LOCK_MINUTES } from "@/lib/security/policy";

// The shell only decorates. Access is decided in the data layer, which every
// page calls on every request — a layout does not re-run on client navigation.
export default async function RepAppLayout({ children }: { children: React.ReactNode }) {
  const [viewer, claims, leads] = await Promise.all([getViewer(), listClaims(), listLeads()]);

  return (
    <RepShell
      viewer={{
        name: viewer.name,
        email: viewer.email,
        title: viewer.title,
        territory: viewer.territory,
        states: viewer.states,
        preview: viewer.preview,
      }}
      counts={{
        leads: [...leads.live, ...leads.sample].filter((lead) => lead.status === "New").length,
        service: claims.filter((claim) => claim.status === "New").length,
      }}
    >
      {children}
      <IdleLock minutes={IDLE_LOCK_MINUTES} />
    </RepShell>
  );
}
