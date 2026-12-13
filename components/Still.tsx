import { existsSync } from "node:fs";
import { join } from "node:path";
import { getImageProps } from "next/image";

/**
 * A small picture of a topic's figure, light or dark to match the page.
 * The files come from scripts/stills.mjs; a topic without one renders nothing.
 */
export function Still({ slug, sizes, className = "" }: { slug: string; sizes: string; className?: string }) {
  if (!existsSync(join(process.cwd(), "public/stills", `${slug}.jpg`))) return null;
  const common = { alt: "", width: 1200, height: 900, sizes, quality: 75 };
  const light = getImageProps({ ...common, src: `/stills/${slug}.jpg` }).props;
  const dark = getImageProps({ ...common, src: `/stills/${slug}-dark.jpg` }).props;
  return (
    <picture className={`block overflow-hidden border-[0.5px] border-rule bg-paper ${className}`}>
      <source media="(prefers-color-scheme: dark)" srcSet={dark.srcSet} sizes={sizes} />
      <img {...light} alt="" loading="lazy" className="block aspect-[4/3] h-auto w-full scale-[1.4] object-cover transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-[1.48] motion-reduce:transition-none" />
    </picture>
  );
}
