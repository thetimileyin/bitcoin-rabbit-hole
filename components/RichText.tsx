import Link from "next/link";
import { Fragment, type ReactNode } from "react";

/**
 * Renders the content mini-syntax:
 *   [[slug|label]]  → link to /topics/slug
 *   **bold**        → <strong>
 *   *italic*        → <em>
 */
const TOKEN = /(\[\[[^|\]]+\|[^\]]+\]\]|\*\*[^*]+\*\*|\*[^*]+\*)/g;

export function RichText({ text }: { text: string }) {
  const parts = text.split(TOKEN).filter((p) => p !== "");
  return (
    <>
      {parts.map((part, i) => {
        let node: ReactNode = part;
        const link = part.match(/^\[\[([^|\]]+)\|([^\]]+)\]\]$/);
        if (link) {
          node = (
            <Link href={`/topics/${link[1]}`} className="topic-link">
              {link[2]}
            </Link>
          );
        } else if (part.startsWith("**") && part.endsWith("**")) {
          node = <strong className="font-semibold">{part.slice(2, -2)}</strong>;
        } else if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
          node = <em>{part.slice(1, -1)}</em>;
        }
        return <Fragment key={i}>{node}</Fragment>;
      })}
    </>
  );
}
