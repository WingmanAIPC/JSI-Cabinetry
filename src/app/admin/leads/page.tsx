import type { Metadata } from "next";
import { LeadsView } from "@/components/admin/leads";
import { listAdminLeads } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Leads" };

export default async function AdminLeadsPage() {
  const { leads, dealers } = await listAdminLeads();
  return <LeadsView leads={leads} dealers={dealers} />;
}
