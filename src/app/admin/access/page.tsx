import type { Metadata } from "next";
import { AccessView } from "@/components/admin/access";
import { listAdminPeople } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Portal access" };

export default async function AdminAccessPage(props: PageProps<"/admin/access">) {
  const [{ people, books, ready }, query] = await Promise.all([
    listAdminPeople(),
    props.searchParams,
  ]);
  return <AccessView people={people} books={books} ready={ready} initialAdding={query.add === "1"} />;
}
