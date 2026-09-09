import type { Metadata } from "next";
import { VisualizerWizard } from "@/components/visualizer-wizard";
import { getPublishedStyles } from "@/lib/catalog";
import { higgsfieldConfigured } from "@/lib/higgsfield";

export const metadata: Metadata = { title: "Visualizer" };

export default async function VisualizerPage({
  searchParams,
}: {
  searchParams: Promise<{ style?: string }>;
}) {
  const { style } = await searchParams;
  const styles = await getPublishedStyles();
  return (
    <VisualizerWizard
      styles={styles}
      initialStyle={style}
      live={higgsfieldConfigured()}
    />
  );
}
