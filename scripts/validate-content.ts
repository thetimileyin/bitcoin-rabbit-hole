/**
 * Standalone content check: `npm run validate`.
 * Validates topics and relationships, then reports the graph shape.
 * (The same validation also runs inside `next build`.)
 */
import { allTopics, categories, glossary, predictions, quizzes, relationships } from "../content/index.ts";
import { validateContent } from "../lib/validate.ts";

const problems = validateContent(allTopics, relationships, categories, quizzes, predictions, glossary);
const published = allTopics.filter((t) => t.publishedStatus === "published");

console.log(`Topics: ${allTopics.length} (${published.length} published)`);
console.log(`Relationships: ${relationships.length}`);
console.log(`Quiz questions: ${Object.values(quizzes).flat().length}`);
console.log(`Glossary terms: ${glossary.length}`);
for (const t of published) {
  const d = relationships.filter((r) => r.from === t.slug || r.to === t.slug).length;
  console.log(`  ${String(d).padStart(2)}  ${t.slug}`);
}

if (problems.length) {
  console.error(`\n${problems.length} problem(s):`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log("\nContent is valid.");
