import type { Metadata } from "next";
import { DealersView } from "@/components/admin/dealers";
import { listAdminDealers } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Dealers" };

export default async function AdminDealersPage(props: PageProps<"/admin/dealers">) {
  const [dealers, query] = await Promise.all([listAdminDealers(), props.searchParams]);
  return <DealersView dealers={dealers} initialAdding={query.add === "1"} />;
}
