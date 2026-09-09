import type { Metadata } from "next";
import { CollectionBrowse } from "@/components/collection-browse";
import { getPublishedStyles } from "@/lib/catalog";

export const metadata: Metadata = { title: "Collections" };

export default async function CollectionsPage() {
  const styles = await getPublishedStyles();
  return <CollectionBrowse styles={styles} />;
}
