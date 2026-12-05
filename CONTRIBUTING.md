# Contributing to Bitcoin Rabbit Hole

Bitcoin Rabbit Hole is curated, not generated. Every topic is written by a person, checked against credible sources and reviewed before it is published. Contributions make the collection more accurate and more complete, and every accepted contribution is credited.

## Ways to contribute

You don't need to write code. Each option opens a short form on GitHub; you'll need a free GitHub account.

| You want to… | Use |
|---|---|
| Fix something wrong or out of date | [Report an error](../../issues/new?template=correction.yml) |
| Add or improve a reference | [Suggest a source](../../issues/new?template=source.yml) |
| Link two topics the map doesn't connect | [Suggest a connection](../../issues/new?template=connection.yml) |
| Propose a new topic | [Suggest a topic](../../issues/new?template=topic.yml) |

Every topic page also has an **Improve this page** section with these forms already filled in for that topic.

## Editorial standards

1. **Accuracy over quantity.** A claim stays out until a credible source supports it.
2. **Primary sources first:**
   - the Bitcoin whitepaper;
   - Bitcoin Core and developer documentation;
   - BIPs and BOLT specifications;
   - original forum posts and emails;
   - official records.
   
   Reputable secondary sources are fine for context.
3. **Plain English.** Explain the idea without distorting it. If a simpler sentence would be less true, keep the more accurate one.
4. **Short.** Topics are discoveries, not textbooks.
5. **Disputed means disputed.** Present open debates, such as sound money or Satoshi's identity, as debates, with the strongest version of each side.
6. **No AI-generated text.** You may use tools to research, but submitted wording must be your own and checked by you.
7. **Out of scope:**
   - price predictions;
   - investment advice;
   - promotion of companies, tokens or products;
   - personal information about private individuals.

House style: no em dashes, sentence-case headings, and topics written as questions ("What is a Mempool?").

## How review works

1. **Suggest.** You open an issue using one of the forms. It's labelled `needs review`.
2. **Check.** A maintainer checks the claim against the source and may ask questions in the issue.
3. **Publish.** Accepted changes are written into the content files and go live in the next update. The issue is closed with a link to the change.
4. **Credit.** If you left a name or handle in the form, it appears under **Contributors** on that topic page and on the Contribute page.

Each topic shows the date it was last reviewed.

## Contributing code or content directly

Content lives in typed TypeScript files, separate from the interface:

- `content/topics/*.ts` holds the topics.
- `content/relationships.ts` holds every connection between topics, with a type and a one-line note.
- `content/quizzes.ts` holds three "Check what stuck" questions per topic.

Before opening a pull request, run:

```bash
npm install
npm run validate   # links, connections, sources, quizzes, house style
npm run build
```

`npm run validate` fails if:
- an inline link or relationship points to a missing topic;
- a topic has fewer than three connections, no sources, or not exactly three quiz questions;
- the copy uses em or en dashes.

## Conduct

Be kind, assume good faith, and argue with sources rather than people.
