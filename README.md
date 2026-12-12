# Bitcoin Rabbit Hole

An interactive Bitcoin discovery platform. You arrive curious about one thing and leave knowing ten things you didn't know you wanted to know.

Research, product architecture and design rationale are in [DESIGN.md](DESIGN.md).

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # validates content, type-checks, pre-renders every topic
npm run validate   # content check on its own: links, relationships, sources, house style
```

Requires Node 22.6 or later (the validate script uses Node's built-in TypeScript support). No database, accounts or API keys.

## Deploy

The site needs a Node host, not static files, because `/api/pulse` fetches live network data. Vercel works with no setup: import the repository and every push to `main` deploys.

Set one environment variable once there's a domain:

| Variable | Example | Used for |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://example.com` | Canonical links, link previews, `sitemap.xml` and `robots.txt` |

Until it's set, Vercel's production address is used (and `http://localhost:3000` locally).

## What's inside

| Route | What it is |
|---|---|
| `/` | Homepage: hero, category sentence, live map preview, featured questions, a real seven-step trail, all categories |
| `/topics` | The index, grouped by category |
| `/topics/[slug]` | 25 statically generated topic pages |
| `/glossary` | About 100 short, sourced definitions, A to Z, with a filter; each links to the topic that explains it |
| `/map?focus=slug` | Exploration map (desktop canvas, mobile radial explorer) |
| `/random` | "Take me somewhere" |
| `/play` | Find the thread: get from one topic to another through their connections, in as few steps as you can |
| `/fall` | Your fall: the path you've read, drawn across the map, with a downloadable image |
| `/search-index.json` | The search index (topics, glossary terms, pages), built once at build time |
| `/sitemap.xml`, `/robots.txt` | For search engines. The sitemap leaves out `/fall` and `/random`; robots blocks `/api/` |
| `/api/pulse` | Latest blocks and the next difficulty adjustment from mempool.space, cached for 30 seconds on the server |
| `/contribute` | How to contribute, editorial standards, review process, credits |

## Contributions

Bitcoin Rabbit Hole is curated, not generated. Readers contribute through GitHub issue forms in `.github/ISSUE_TEMPLATE/`:
- report an error;
- suggest a source;
- suggest a connection;
- suggest a topic.

Every topic page has an **Improve this page** box that opens these forms already filled in for that topic.

When a contribution is accepted, add the contributor to that topic's `contributors` list and update `lastReviewed`. The credit then appears on the topic page and on `/contribute`. Editorial standards and the review process are in [CONTRIBUTING.md](CONTRIBUTING.md).

## Adding or editing a topic

1. Add an object to the right file in `content/topics/`. The fields are typed in `content/types.ts`.
2. Connect it in `content/relationships.ts`, with a type and a one-line note saying why the topics connect.
3. Link other topics inline with `[[slug|label]]`, and glossary terms with `{{term-slug|label}}` (the definition shows on hover). Keep term links to a first mention, and outside `*italic*` or `**bold**`.
4. Run `npm run validate`. It fails on:
   - missing or unpublished link targets
   - self-links or duplicate relationships
   - topics with fewer than 3 connections
   - topics with no sources
   - em or en dashes in copy
   - glossary terms with a missing topic, a broken "see" link, no https source or a definition over 320 characters

Glossary terms live in `content/glossary.ts`: one or two plain sentences, one source each, and the topic that covers the term in depth.

Set `publishedStatus: "draft"` to hide a topic everywhere: pages, map, index and random discovery.

To give a topic a visual, set `image.figure` to one of the figures in `components/figures/`. Every topic page also opens with a small map of its own connections, so a topic without a figure still has a visual of its own.

## Architecture notes

- **Content is separate from UI.** Components read it through `lib/content.ts`, which validates it when the module loads, so a broken relationship fails `next build`.
- **Search** (`components/Search.tsx`, `lib/search.ts`) opens from the header, ⌘K / Ctrl+K or `/`. It fetches the static index on first open and ranks results in the browser: names and other names first, then headings, summaries and body text, with every word required.
- **One relationship list** drives topic pages, "fall further" suggestions and the map, so they can't disagree.
- **The map is custom SVG** (`components/map/`). It uses deterministic layouts (`lib/graph-layout.ts`), not a physics engine or a graph library.
- **"Your trail"** is stored in `sessionStorage` (`lib/trail.ts`). It also drives the header's depth counter and the page vignette (`components/Depth.tsx`).
- **Figures** in `components/figures/` are built from real rules or data:
  - the supply curve is computed from the issuance schedule;
  - the genesis bytes are the actual coinbase message;
  - the SHA-256 and proof-of-work demos use the browser's Web Crypto API;
  - the coin picker, halving scrubber, difficulty retarget and Lightning router (`toys.tsx`) follow the real rules: transaction sizes and dust, the halving schedule, the 2,016-block retarget with its ×4 limit, and routing fees worked backwards from the recipient;
  - "Follow a payment" (`PaymentJourney` in `toys.tsx`) simulates a mempool: miners take the best fee rates first, blocks come at random intervals averaging ten minutes, a low fee can be bumped with replace-by-fee, and confirmations climb to six;
  - every figure has an anchor (`#fig-<id>`), which the "Try it" links on `/topics` use;
  - some figures ask for a guess first (`content/predictions.ts`, shown by `Predict.tsx`);
  - the live network figure reads `/api/pulse`, so visitors' browsers only talk to this site.
- **Link previews** come from `pageMeta()` in `lib/site.ts`. Share images are drawn at build time from `lib/og.tsx`: one for the site (`app/opengraph-image.tsx`) and one per topic with its title and category (`app/topics/[slug]/opengraph-image.tsx`). They use Schibsted Grotesk and Inter Tight from `assets/fonts/` (SIL Open Font License) with kerning hidden, because the image renderer measures text without it and would otherwise space words unevenly.
- **Photos** live in `assets/images/`. Use only public-domain or Creative Commons images, credit each one where it appears, and record its author, licence and source in `assets/images/CREDITS.md`.
- **Icons** are [MingCute](https://www.mingcute.com/) (Core Regular, Apache-2.0), via `@mingcute/react`, wrapped in `components/icons.tsx`.
- **Buttons** use a shared `.bloom` hover: an orange copy of the label, masked by a circle, opens from where the pointer entered, so the text changes colour exactly where the orange reaches (`components/BloomPointer.tsx`).
- **Design tokens** (colour, type, motion) are CSS variables in `app/globals.css`, with a dark theme that follows the system setting. All motion respects `prefers-reduced-motion`.

## QA performed

- `tsc --noEmit` and `next build` are clean. All 25 topics are pre-rendered.
- **Links**:
  - a crawl of every internal link (54 URLs) found no non-200 responses;
  - unknown topics return 404;
  - an invalid `?focus=` falls back to the default topic.
- **External sources**: all 44 URLs checked. 41 return 200 directly. The 3 that block automated requests (IMF, BLS) were confirmed in a browser.
- **Accessibility**: an axe-core WCAG 2.2 AA plus best-practice audit of all 30 routes is clean in light and dark themes.
- **Keyboard**: Tab and Enter work on map nodes, arrow keys pan, and +, −, 0 and F zoom, reset and fit.
- **Spacing**: `scripts/qa/spacing.js` measures glyphs and small marks (dots, squares, icons) and flags any on the same line that touch or sit under 6px apart.
- **Layout**: `scripts/qa/overflow.js` sweeps every page at 1440, 1024, 768 and 375px. It checks for sideways scroll, text escaping its card or frame, and clipped content. The last run found 0 issues.
- **Demos and logic**:
  - live SHA-256 output matches the standard "abc" test vector;
  - a proof-of-work result was checked against Node's crypto;
  - random discovery avoids recently visited topics and handles an empty collection.
