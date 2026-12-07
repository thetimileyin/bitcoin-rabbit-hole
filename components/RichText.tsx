import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { glossary } from "@/content/glossary";
import { TermLink } from "./TermLink";

/**
 * Renders the content mini-syntax:
 *   [[slug|label]]  → link to /topics/slug
 *   {{term|label}}  → glossary term, with its definition on hover
 *   **bold**        → <strong>
 *   *italic*        → <em>
 */
const TOKEN = /(\[\[[^|\]]+\|[^\]]+\]\]|\{\{[^|}]+\|[^}]+\}\}|\*\*[^*]+\*\*|\*[^*]+\*)/g;

const TERMS = new Map(glossary.map((g) => [g.slug, g]));
/** Definitions may contain topic links; the hover card shows plain text. */
const plain = (s: string) => s.replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, "$1");

export function RichText({ text }: { text: string }) {
  const parts = text.split(TOKEN).filter((p) => p !== "");
  return (
    <>
      {parts.map((part, i) => {
        let node: ReactNode = part;
        const link = part.match(/^\[\[([^|\]]+)\|([^\]]+)\]\]$/);
        const term = part.match(/^\{\{([^|}]+)\|([^}]+)\}\}$/);
        if (link) {
          node = (
            <Link href={`/topics/${link[1]}`} className="topic-link">
              {link[2]}
            </Link>
          );
        } else if (term) {
          const g = TERMS.get(term[1]);
          node = g ? (
            <TermLink slug={g.slug} term={g.term} definition={plain(g.definition)}>
              {term[2]}
            </TermLink>
          ) : (
            term[2]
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
