import { createWriteStream, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import { catalog, siteImages } from "../src/data/catalog";

const ROOT = join(import.meta.dirname, "..");
const PUBLIC = join(ROOT, "public");
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";

const PAGES = [
  "https://www.jsicabinetry.com/",
  "https://www.jsicabinetry.com/designer-kitchen",
  "https://www.jsicabinetry.com/premier-kitchen",
  "https://www.jsicabinetry.com/designer-bathroom",
  "https://www.jsicabinetry.com/premier-bathroom",
  "https://www.jsicabinetry.com/accent-colors",
  "https://www.jsicabinetry.com/gallery",
  "https://www.jsicabinetry.com/why-jsi",
];

function ensureDir(filePath: string) {
  mkdirSync(dirname(filePath), { recursive: true });
}

async function download(url: string, dest: string) {
  if (existsSync(dest)) return { url, dest, skipped: true };
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok || !res.body) {
    throw new Error(`Failed ${res.status} ${url}`);
  }
  ensureDir(dest);
  await pipeline(Readable.fromWeb(res.body as never), createWriteStream(dest));
  return { url, dest, skipped: false };
}

function extFrom(url: string) {
  const clean = url.split("?")[0];
  const ext = clean.slice(clean.lastIndexOf("."));
  if ([".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext.toLowerCase())) {
    return ext.toLowerCase() === ".jpeg" ? ".jpg" : ext.toLowerCase();
  }
  return ".jpg";
}

function extractMedia(html: string) {
  const urls = new Set<string>();
  const re =
    /https?:\/\/www\.jsicabinetry\.com\/media\/[^"'\\\s>]+\.(?:jpg|jpeg|png|webp)/gi;
  const rel = /\/media\/(?:catalog|wysiwyg|logo|favicon)\/[^"'\\\s>]+\.(?:jpg|jpeg|png|webp)/gi;
  for (const match of html.match(re) ?? []) urls.add(match.split("?")[0]);
  for (const match of html.match(rel) ?? []) {
    urls.add(`https://www.jsicabinetry.com${match.split("?")[0]}`);
  }
  return [...urls];
}

async function main() {
  const manifest: Record<string, string> = {};
  const failures: string[] = [];

  await download(siteImages.logo, join(PUBLIC, "logo.png"));
  await download(siteImages.favicon, join(PUBLIC, "favicon.png"));
  await download(siteImages.homepageHero, join(PUBLIC, "images/home/hero.jpg"));
  await download(siteImages.amesburyHero, join(PUBLIC, "images/home/amesbury.jpg"));
  await download(siteImages.visualizerHero, join(PUBLIC, "images/home/visualizer.jpg"));
  await download(siteImages.yarmouthHero, join(PUBLIC, "images/home/yarmouth.jpg"));
  await download(siteImages.trentonHero, join(PUBLIC, "images/home/trenton.jpg"));
  await download(siteImages.vanityHero, join(PUBLIC, "images/home/vanity.jpg"));
  await download(
    "https://www.jsicabinetry.com/media/catalog/category/Essex_Kitchen.jpg",
    join(PUBLIC, "images/home/essex.jpg"),
  );

  for (const style of catalog) {
    try {
      const doorDest = join(PUBLIC, `images/catalog/${style.slug}-door.jpg`);
      const heroDest = join(PUBLIC, `images/catalog/${style.slug}-hero.jpg`);
      await download(style.remoteDoor, doorDest);
      await download(style.remoteHero, heroDest);
      manifest[style.slug] = style.slug;
    } catch (error) {
      failures.push(`${style.slug}: ${(error as Error).message}`);
    }
  }

  const extra = new Set<string>();
  for (const page of PAGES) {
    try {
      const res = await fetch(page, { headers: { "User-Agent": UA } });
      const html = await res.text();
      for (const url of extractMedia(html)) extra.add(url);
    } catch (error) {
      failures.push(`page ${page}: ${(error as Error).message}`);
    }
  }

  let i = 0;
  for (const url of extra) {
    const name = `gallery-${String(i++).padStart(3, "0")}${extFrom(url)}`;
    try {
      await download(url, join(PUBLIC, "images/gallery", name));
    } catch {
      failures.push(url);
    }
  }

  writeFileSync(
    join(PUBLIC, "images/manifest.json"),
    JSON.stringify({ downloaded: Object.keys(manifest).length, extra: extra.size, failures }, null, 2),
  );
  console.log(`Catalog: ${Object.keys(manifest).length} styles`);
  console.log(`Gallery extras: ${extra.size}`);
  console.log(`Failures: ${failures.length}`);
  if (failures.length) console.log(failures.slice(0, 20).join("\n"));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
