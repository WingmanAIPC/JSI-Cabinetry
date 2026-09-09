import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { VisualizerCta } from "@/components/visualizer-cta";
import { catalog } from "@/data/catalog";
import { constructionList, getStyleBySlug } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return catalog.map((style) => ({ slug: style.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const style = await getStyleBySlug(slug);
  return { title: style?.name ?? "Collection" };
}

export default async function StylePage({ params }: Props) {
  const { slug } = await params;
  const style = await getStyleBySlug(slug);
  if (!style) notFound();

  const construction = constructionList(style);

  return (
    <div className="bg-ivory">
      <div className="grid gap-[10px] p-[10px] lg:grid-cols-[1.4fr_1fr]">
        <div
          className="min-h-[70vh] bg-cover bg-center"
          style={{ backgroundImage: `url(${style.hero_image})` }}
        />
        <div className="flex min-h-[70vh] flex-col justify-end bg-stone px-8 py-12 lg:px-12">
          <p className="text-[11px] uppercase tracking-[0.24em] text-navy/50">
            {style.series} · {style.room}
          </p>
          <h1 className="mt-3 font-heading text-4xl text-navy md:text-5xl">
            {style.name}
          </h1>
          <p className="mt-4 max-w-md text-navy/75">{style.description}</p>
          <dl className="mt-8 grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-navy/50">Door</dt>
              <dd>{style.door_style}</dd>
            </div>
            <div>
              <dt className="text-navy/50">Finish</dt>
              <dd>{style.finish}</dd>
            </div>
            <div>
              <dt className="text-navy/50">Overlay</dt>
              <dd>{style.overlay}</dd>
            </div>
            <div>
              <dt className="text-navy/50">Drawer</dt>
              <dd>{style.drawer_front}</dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-wrap gap-2">
            <Link
              href={`/visualizer?style=${style.slug}`}
              className="btn-solid"
            >
              Visualize this door
            </Link>
            <Link href="/find-a-dealer" className="btn-outline">
              Find a dealer
            </Link>
          </div>
        </div>
      </div>
      <section className="mx-auto grid max-w-5xl gap-8 px-6 py-16 md:grid-cols-2">
        <div
          className="min-h-[48vh] bg-contain bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${style.door_image})` }}
        />
        <div>
          <h2 className="font-heading text-3xl">Built like it looks.</h2>
          <ul className="mt-6 space-y-3 text-navy/75">
            {construction.map((item) => (
              <li key={item} className="border-b border-navy/10 pb-3">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <VisualizerCta style={style.room === "kitchen" ? style.slug : undefined} />
    </div>
  );
}
