import type { Metadata } from "next";
import { VisualizerWizard } from "@/components/visualizer-wizard";
import { getPublishedStyles } from "@/lib/catalog";
import { visualizerConfigured } from "@/lib/visualizer-ai";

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
      live={visualizerConfigured()}
      autoStart={Boolean(go || style)}
    />
  );
}
