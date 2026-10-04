import type { Metadata } from "next";
import { JobsView } from "@/components/admin/jobs";
import { listAdminJobs } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Visualizer renders" };

export default async function AdminJobsPage() {
  return <JobsView jobs={await listAdminJobs()} />;
}
