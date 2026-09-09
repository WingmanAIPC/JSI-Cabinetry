import type { Metadata } from "next";
import { VisualizerWizard } from "@/components/visualizer-wizard";
import { getPublishedStyles } from "@/lib/catalog";
import { higgsfieldConfigured } from "@/lib/higgsfield";

export const metadata: Metadata = { title: "Visualizer" };

export default async function VisualizerPage({
  searchParams,
}: {
  searchParams: Promise<{ style?: string; go?: string }>;
}) {
  const { style, go } = await searchParams;
  const styles = await getPublishedStyles();
  return (
    <VisualizerWizard
      styles={styles}
      initialStyle={style}
      live={higgsfieldConfigured()}
      autoStart={Boolean(go || style)}
    />
  );
}
