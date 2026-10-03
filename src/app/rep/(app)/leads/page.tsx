import type { Metadata } from "next";
import { LeadInbox } from "@/components/rep/lead-inbox";
import { PageHeader } from "@/components/rep/ui";
import { getViewer, listLeads } from "@/lib/rep/data";

export const metadata: Metadata = { title: "Leads" };

export default async function LeadsPage() {
  const [leads, viewer] = await Promise.all([listLeads(), getViewer()]);
  const fresh = [...leads.live, ...leads.sample].filter((lead) => lead.status === "New").length;

  return (
    <>
      <PageHeader
        eyebrow={viewer.territory}
        title="Leads"
        description={
          fresh
            ? `${fresh} homeowner ${fresh === 1 ? "inquiry is" : "inquiries are"} waiting for a dealer. Most arrive from the kitchen visualizer with a render attached.`
            : "Every homeowner inquiry has a dealer. New ones land here the moment they come in."
        }
      />
      <LeadInbox
        live={leads.live}
        sample={leads.sample}
        dealers={leads.dealers}
        canManageSite={viewer.role === "manager"}
      />
    </>
  );
}
