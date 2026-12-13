/**
 * Photographs each topic's figure into public/stills/<slug>.jpg (light) and <slug>-dark.jpg,
 * for share images and the small pictures beside topic links.
 *
 * Needs the dev server running (npm run dev) and Google Chrome installed.
 * Usage: node scripts/stills.mjs [slug ...]
 */
import { execFile } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";

const run = promisify(execFile);
const BASE = process.env.STILLS_BASE ?? "http://localhost:3000";
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const OUT = join(process.cwd(), "public/stills");

const index = await (await fetch(`${BASE}/search-index.json`)).json();
const all = index.filter((e) => e.kind === "topic").map((e) => e.href.split("/").pop());
const slugs = process.argv.slice(2).length ? process.argv.slice(2) : all;
const tmp = await mkdtemp(join(tmpdir(), "stills-"));

let made = 0;
for (const slug of slugs) {
  const url = `${BASE}/still/${slug}`;
  const res = await fetch(url); // also compiles the page before Chrome visits it
  if (res.status !== 200) continue; // no figure
  for (const dark of [false, true]) {
    const png = join(tmp, `${slug}${dark ? "-dark" : ""}.png`);
    await run(CHROME, [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--window-size=800,600",
      "--force-device-scale-factor=1.5",
      "--virtual-time-budget=6000",
      ...(dark ? ["--force-dark-mode", "--blink-settings=preferredColorScheme=0"] : ["--blink-settings=preferredColorScheme=1"]),
      `--user-data-dir=${join(tmp, "profile")}`,
      `--screenshot=${png}`,
      url,
    ]);
    await sharp(png).jpeg({ quality: 82, mozjpeg: true }).toFile(join(OUT, `${slug}${dark ? "-dark" : ""}.jpg`));
  }
  made++;
  console.log(`✓ ${slug}`);
}
await rm(tmp, { recursive: true, force: true });
console.log(`${made} stills in public/stills`);
