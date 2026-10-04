import type { Metadata } from "next";
import { GalleryView } from "@/components/admin/gallery";
import { listAdminGallery } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Gallery" };

export default async function AdminGalleryPage() {
  return <GalleryView items={await listAdminGallery()} />;
}
