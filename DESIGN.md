# Bitcoin Rabbit Hole: research, architecture and design direction

Written before implementation. It records what the research showed and why the product looks and behaves the way it does.

## 1. Research (Mobbin)

| Pattern | Seen in | What we take | What we leave |
|---|---|---|---|
| Headline → standfirst → one metadata line, narrow reading column | [NYT](https://mobbin.com/screens/e3d0c4c8-4c37-4284-830a-7b0bf238101d), [Quartz](https://mobbin.com/screens/fdd601ef-f35f-4a45-86d4-32db931fb444) | Topic header order. Reading time in metadata, never in a badge. | Share and bookmark toolbars. |
| Small uppercase label above the title | [Substack](https://mobbin.com/screens/748e369a-1f0e-444f-a010-dd66dafd23bb) | Category label above each topic title, as a link back to its category. | Using a label above every section. |
| Related reading in a side column | [GetYourGuide](https://mobbin.com/screens/7771ec75-2458-4381-9cbe-f0cb87d4b027) | A sticky "Connected to" rail on desktop, grouped by relationship type. | Thumbnails on every related item. |
| Categories written as one run-on sentence | [ZARA](https://mobbin.com/screens/1a889d4d-b96d-4f5a-a3f7-9f359617acc1) | Homepage categories as one sentence: "Fall into Mining, Money, Privacy…". Hovering one word fades the others. | Fashion photography. |
| Node graph as the hero image, with monospace labels | [Weavy](https://mobbin.com/screens/94f6c424-5dd7-470f-b852-92b58e658292) | A live, interactive map preview on the homepage instead of a stock image. | A dark workflow-canvas look. |
| One root node, expand one level at a time, counts on collapsed groups | [incident.io](https://mobbin.com/screens/a9d57162-52d3-4f8b-a5a2-4159869c5532), [Gemini Notebook](https://mobbin.com/screens/0ff2e719-03f4-4d30-8a9e-ffedd11317a1) | The map shows the focus topic and its direct connections first. The second ring is opt-in. | Sidebar control panels. |
| One focus card with related ideas around it | [Fabric](https://mobbin.com/screens/ce2891c8-990e-40b4-85d8-86bc001c0f0b) | A radial layout around the focus topic, so its relationships read at a glance. | |
| Edge labels, plus zoom / fit / reset controls | [Jira](https://mobbin.com/screens/a0c33552-efdb-4cc7-b228-0e86e0c33b7d) | Relationship labels on the focus topic's edges only. A compact controls bar. | Labelling every edge. |
| Every node shown at once | [Profound](https://mobbin.com/screens/2208a78b-e153-4a3a-ab4d-83e0bfa1fbd4) | **Anti-pattern.** An unreadable tangle. | |
| Linear syllabus (Module 1, Module 2…) | [Coursera](https://mobbin.com/screens/96fd5ba3-c8bd-4fbc-b875-9b58e616c622), [Udemy](https://mobbin.com/screens/987d1aea-1d31-4f63-ae58-5989ee6837c7) | **Anti-pattern** for this product: it is the classroom feel we are avoiding. | Progress bars, locks, numbered lessons. |
| Metadata blocks (length, difficulty) | [MasterClass](https://mobbin.com/screens/f740077c-9cac-413e-85f8-0438ca7467ce) | Difficulty, reading time and connection count in a compact monospace strip. | |
| Compact related rows on mobile | [LinkedIn](https://mobbin.com/screens/2f3a3f4a-f09e-40e4-83a3-7dad19bc037e) | On mobile, the related-topics rail turns into a list of rows the full width of the screen. | |

**What the research says:** editorial products build trust through restraint (a narrow column, one metadata line, generous spacing). Knowledge-graph products are only readable when they show *one focus at a time*. The learning apps that feel most like school are the ones that number and lock content. So this product should read like a publication, explore like a focused graph, and never number or lock anything.

## 2. Product and UX architecture

**Routes**
- `/` homepage: an invitation, not a landing page.
- `/topics`: an index of all topics, grouped by category (the encyclopedia view). Categories link here with an anchor.
- `/topics/[slug]`: one topic.
- `/map?focus=slug`: the exploration map.
- `/random`: "Take me somewhere", a short anticipation moment, then a redirect.

**Navigation model.** Three persistent actions: Topics, Map, Take me somewhere. Everything else is a link *inside the content*. There is no menu tree to learn.

**Exploration model.**
- *Relationships are data*, kept in one file (`content/relationships.ts`). Topic pages, the map and "fall further" suggestions all read from it, so the map can never disagree with the pages.
- Each edge has a type (Built on, Leads to, Explains, Related to, Contrasts with, Historical predecessor of) and a one-line note saying *why* the two topics are connected.
- **Your trail** is a local, session-only record of the topics you've visited (sessionStorage). It appears as a breadcrumb on topic pages and as highlighted nodes on the map, and random discovery uses it to avoid repeats.

**Content model.** Typed TypeScript objects (`content/topics/*.ts`). Each body is a list of blocks (paragraph, heading, list, quote, comparison, timeline, figure), so each topic can have its own shape. Inline cross-links use `[[slug|label]]`. A validation script fails the build on missing slugs, orphan topics, missing sources or self-links.

**Responsive behaviour.**
- Topic: one column under 1024px. The "Connected to" rail moves to just after the introduction, so connections show up early.
- Map: on desktop, a canvas you can pan and zoom, with a side panel. Under 768px, a radial view of the focus topic plus a list of its connections that you tap to refocus. No pinch-zoom puzzle.

## 3. Visual direction

**Design read:** an editorial knowledge product for curious adults. It combines a scientific encyclopedia with Swiss information design and a museum's object labels. Dials: variance 7, motion 4, density 3.

- **Type.** *Anton* (heavy, condensed, set in capitals) for headlines, like a poster. *Inter Tight* for the interface and supporting text. *Source Serif 4* for reading. This is an encyclopedia, and long-form explanation reads better in a serif with optical sizes. *Geist Mono* for technical metadata: hashes, block heights, units, reading time. Emphasis uses italic in the same family, never a mixed family.
- **Colour.** Paper `#F2F0EA`, ink `#161513`, graphite neutrals, and **one accent: signal vermilion `#C8410B`** (4.9:1 on paper). It nods to Bitcoin without being Bitcoin orange `#F7931A`, which appears nowhere. The accent is used for: the current node, inline links on hover, the random-discovery action and data marks in diagrams. A dark theme follows the system setting.
- **Shape.** Square corners everywhere (radius 0). Hairline 1px rules instead of cards. Elevation only for floating panels on the map.
- **Imagery.** Instead of stock photos, every topic gets a real **figure**: a diagram, chart or interactive demo built from accurate data (live SHA-256 in the browser, a supply curve computed from the issuance schedule, the genesis block's actual coinbase bytes, a payment channel whose balance you can move). Every topic header also carries a small constellation of its own connections, so topics without a figure still open with a meaningful visual rather than an empty frame.
- **Motion.** Purposeful only:
  - the map recentres smoothly when you change focus (state change);
  - random discovery shuffles titles like a departure board for about a second before landing (anticipation);
  - hovering a category word fades the others (focus);
  - press feedback on buttons.
  All of it collapses to an instant change under `prefers-reduced-motion`.

## 4. Accessibility commitments
- Semantic landmarks and one `h1` per page. Headings in order.
- Every map node is a focusable button with an accessible name. The side panel is a plain-text list of the same relationships.
- Visible focus rings (2px accent offset). Touch targets of at least 44px.
- Text contrast of at least 4.5:1 in both themes.
- Figures have a `figcaption` and an SVG `title`/`desc`.

## 5. Refinement pass

- **Category voices.** The same system speaks differently per category:
  - *History* is an archive plate (dark ground, serif italic title).
  - *Money* is an essay (serif title).
  - *Technology* sits on engineering paper.
  - *Mining* has a fading field of hash dots.
  - *Privacy* titles arrive redacted, then the bar lifts.
  - *Payments* close with a dashed route line.
  - *Basics* stays plain.
- **Topic constellation.** Each header shows the topic's own neighbourhood. Every node is a link.
- **Line grammar.** The same three line styles are used in every graph:
  - solid: built on, or came before;
  - dashed with an arrow: leads to, or explains;
  - dotted: related, or contrasting.
  
  Map node size reflects how connected a topic is.
- **Falling transitions.** React `<ViewTransition>` makes the old page lift away while the new one rises, the header stays anchored, and the title you clicked morphs into the next page's heading. A scroll-driven progress line tracks reading. All of it switches off under reduced motion.
