import Image from "next/image";
import plaque from "@/assets/images/pizza-plaque.jpg";

/**
 * Photographs. Each one is freely licensed, credited where it appears,
 * and recorded with its source in assets/images/CREDITS.md.
 */
function Photo({ src, alt, credit, licence, href }: { src: typeof plaque; alt: string; credit: string; licence: string; href: string }) {
  return (
    <div className="mx-auto max-w-sm">
      <Image src={src} alt={alt} placeholder="blur" sizes="(min-width: 1024px) 384px, 90vw" className="h-auto w-full" />
      <p className="mt-3 text-[12px] text-ink-3">
        Photo: {credit},{" "}
        <a href={href} target="_blank" rel="noreferrer" className="underline decoration-rule underline-offset-2 hover:text-ink">
          {licence}, via Wikimedia Commons
        </a>
      </p>
    </div>
  );
}

export function PizzaPlaque() {
  return (
    <Photo
      src={plaque}
      alt="A carved wooden plaque reading: Papa John's, makers of the famous Bitcoin Pizzas, May 22, 2010. Jacksonville, Florida, home of the first Bitcoin purchase."
      credit="Sanjev Rajaram"
      licence="CC0"
      href="https://commons.wikimedia.org/wiki/File:Bitcoin_Pizza_Day_Papa_John%E2%80%99s_Atlantic_Ave_Jacksonville_FL.jpg"
    />
  );
}
