import type { Metadata } from "next";
import { OverviewView } from "@/components/admin/overview";
import { getAdminOverview } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Home" };

export default async function AdminHomePage() {
  return <OverviewView overview={await getAdminOverview()} />;
}
