import type { Metadata } from "next";
import { CatalogView } from "@/components/admin/catalog";
import { listAdminStyles } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Catalog" };

export default async function AdminCatalogPage() {
  return <CatalogView styles={await listAdminStyles()} />;
}
