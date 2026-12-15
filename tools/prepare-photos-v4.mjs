/**
 * Prepares the photography for version 4.
 *
 *   node tools/prepare-photos-v4.mjs
 *
 * GitHub Pages has no image optimisation, so next/image serves whatever
 * file it is given. This resizes and recompresses every photo version 4
 * uses into public/photo/v4/, so the heaviest page weighs a fraction of
 * the raw originals (some were 2–3.5 MB).
 *
 * Sources are the real photographs from the previous proposal: the
 * web-sized set already in public/photo, plus originals kept in the
 * sibling vynosium2 repository. Re-run only when the selection changes;
 * the outputs are committed.
 */

import sharp from "sharp";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const originals = join(root, "..", "vynosium2", "assets", "img");
const pub = join(root, "public", "photo");
const out = join(pub, "v4");
mkdirSync(out, { recursive: true });

/** [output name, source, max width] */
const JOBS = [
  // Architecture and renovation — originals from vynosium2.
  ["fasada-soumrak", join(originals, "v zahradach", "20260804122128679.jpg"), 2200],
  ["ulice-architektura", join(originals, "v zahradach", "20260804121706447.jpg"), 2000],
  ["chodba-po-rekonstrukci", join(originals, "v zahradach", "20260804122128629.jpg"), 1600],
  ["dvere-po-rekonstrukci", join(originals, "v zahradach", "20260804122128601.jpg"), 1400],
  ["letecky-pohled", join(originals, "foto-bytu", "JAROV-DJI_20250226154951_0581_D-HDR_R2.jpg"), 2000],
  ["fasada-po-obnove", join(originals, "foto-bytu", "JAROV-6R4A4020-HDR.jpg"), 1600],
  ["loft-schodiste", join(originals, "foto-bytu", "6R4A8055-HDR.jpg"), 1800],
  ["koupelna", join(originals, "foto-bytu", "20250120115409795.jpg"), 1400],
  ["pokoj-svetly", join(originals, "foto-bytu", "20250120115409850.jpg"), 1400],
  // Visualisations — labelled as such wherever they appear.
  ["viz-obyvak", join(originals, "foto-bytu", "20260213152615863.1920x1920.webp"), 1920],
  ["viz-loznice", join(originals, "foto-bytu", "20260213152749337.1920x1920.webp"), 1600],
  ["viz-kuchyn", join(originals, "foto-bytu", "20250120115409675.png"), 1600],
  ["viz-predsin", join(originals, "foto-bytu", "1.png"), 1400],
  // The web-sized set already in this repository.
  ...Array.from({ length: 8 }, (_, i) => [`int-${i + 1}`, join(pub, "interiery", `interier-${i + 1}.jpg`), 1400]),
  ["proj-brno", join(pub, "projekty", "brno-kralovo-pole.jpg"), 1200],
  ["proj-karlin", join(pub, "projekty", "karlin-loft-2kk.jpg"), 1200],
  ["proj-ostrava", join(pub, "projekty", "ostrava-poruba-1kk.jpg"), 1200],
  ["proj-plzen", join(pub, "projekty", "plzen-portfolio-3-byty.jpg"), 1200],
  ["proj-smichov", join(pub, "projekty", "smichov-investicni-byt.jpg"), 1200],
  ["proj-vinohrady", join(pub, "projekty", "vinohrady-byt-3kk.jpg"), 1200],
  ...["karlin-loft", "brno-zabovresky-pronajem", "vinohrady-2plus1", "plzen-portfolio"].flatMap((name) => [
    [`pp-${name}-pred`, join(pub, "pred-po", `${name}-pred.jpg`), 1200],
    [`pp-${name}-po`, join(pub, "pred-po", `${name}-po.jpg`), 1200],
  ]),
  ...["pasivni-prijem", "zhodnotit-byt", "zhodnoceni-kapitalu", "budovani-majetku"].map((name) => [
    `cesta-${name}`,
    join(pub, "cesty", `${name}.jpg`),
    1800,
  ]),
];

let total = 0;
for (const [name, source, width] of JOBS) {
  if (!existsSync(source)) {
    console.warn(`  chybí zdroj: ${source}`);
    continue;
  }
  const target = join(out, `${name}.jpg`);
  const info = await sharp(source)
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .jpeg({ quality: 74, mozjpeg: true, progressive: true })
    .toFile(target);
  total += info.size;
  console.log(`  ${name}.jpg  ${info.width}×${info.height}  ${Math.round(info.size / 1024)} kB`);
}
console.log(`\n${JOBS.length} fotek, celkem ${Math.round(total / 1024)} kB`);
