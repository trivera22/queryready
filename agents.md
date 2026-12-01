# agents.md: how QueryReady is built, and why

This file is the build log and design rationale for QueryReady, a SQL interview practice site built for Tanner's Digital Product course project. It's written for any person or AI agent picking up the code: read it before changing things.

## What the product is

**Problem.** People preparing for data/analytics interviews need to practice SQL the way it's tested: interview-style questions, on unfamiliar but realistic data, under time pressure, with feedback. Existing practice sites use toy tables and generic prompts, and beginners hit a wall without a quick way to learn the concept they're missing.

**Solution.** A free, public website where you:

1. **Search any theme** you care about (coffee, NBA, Spotify…) and get **real Kaggle datasets**.
2. **Practice interview questions** on that data, Easy → Medium → Hard, in a real SQL engine, with automatic grading, hints, solutions and interviewer follow-up questions.
3. **Learn as you go** from a short, friendly **SQL guide** (16 chapters). Every question links to the chapters it tests, and a wrong answer suggests what to read.
4. **Take a 25-minute mock interview** (one Easy, one Medium, one Hard question, no solutions, hints cost points) and get a score, hire/no-hire verdict and debrief.
5. **Track readiness**: a 0–100 score from concept mastery and recent mock scores, a concept map, and a "next step" recommendation.

## Architecture (and why it's this simple)

**Static site, no backend, no database server, no accounts.** Hosted on GitHub Pages from `trivera22/queryready`.

| Piece | Choice | Why |
|---|---|---|
| Hosting | GitHub Pages (static files) | Requirement: publicly shippable, works without Claude, least effort. Free, HTTPS, no server to run. |
| SQL engine | [sql.js](https://sql.js.org) 1.10.3 (SQLite compiled to WebAssembly), vendored in `vendor/` | Real SQL in the browser; every user gets their own private database, so there's nothing to host or secure. Vendored (not CDN) so the site doesn't break if a CDN is blocked. |
| Data | 8 Kaggle datasets as CSV in `data/` + live Kaggle API | Built-in packs always work (demo-safe). Live search covers "any theme". |
| Progress | `localStorage` in the user's browser | No login needed. Trade-off: progress doesn't sync across devices. |
| Framework | None. Plain HTML/CSS/JS (`index.html`, `styles.css`, `app.js`) | Zero build step, easy to read for a course project, nothing to install. |

### Files

```
index.html     page shell, nav, script tags
styles.css     all styling (light + dark theme via prefers-color-scheme)
app.js         the whole app: router, SQL engine, Kaggle client, grader, question generator, views
packs.js       built-in dataset packs: metadata + 48 hand-written questions (window.QR_PACKS)
guide.js       guide chapters (window.QR_GUIDE)
catalog.json   saved index of ~824 popular Kaggle CSV datasets across 120 themes (search fallback)
data/*.csv     the built-in datasets, cleaned
vendor/        sql.js (sql-wasm.js + sql-wasm.wasm) and its MIT license
```

`app.js` sections, top to bottom: helpers → saved progress → SQL engine/CSV loader → packs → Kaggle client → question generator → run & grade → router → views (Find data, practice workspace, mock interview, guide, readiness).

## How Kaggle access works

Tested on 2026-11-30 from a normal web page (not kaggle.com):

- `GET https://www.kaggle.com/api/v1/datasets/list?search=<theme>&filetype=csv&sortBy=votes` works **without an API key or login**, and Kaggle sends CORS headers, so a browser page can call it directly.
- `GET /api/v1/datasets/list/<owner>/<slug>` lists a dataset's files.
- `GET /api/v1/datasets/download/<owner>/<slug>/<file>` redirects to a signed Google Storage URL and returns the CSV, **sometimes zipped** (`PK` header). `app.js` has a small zip reader (`unzipFirst`) using the browser's built-in `DecompressionStream("deflate-raw")`, including Zip64 sizes.
- Kaggle rate-limits bursts (HTTP 429). The app makes one search call per search and 1–5 calls per dataset load, which stays well under it.

**Fallbacks, in order:**
1. If live search fails (offline, rate-limited, Kaggle changes CORS), the app searches `catalog.json`, a saved index of ~824 Kaggle datasets I pulled for 120 themes, and says so on screen.
2. If a dataset download fails, the app links to its Kaggle page and the user can download the CSV and drop it into **Bring your own CSV**.
3. The 8 built-in packs need no network beyond the site itself.

**Why not a Kaggle API key?** Keys can't be put in a public static site (anyone could read them), and asking every user for their own key is friction. The keyless endpoints above were enough.

**Limits.** Up to 4 CSVs per dataset, each ≤ 40 MB, ≤ 60 MB total, and ≤ 60,000 rows per table, so the browser stays responsive.

## Built-in packs (the demo-safe core)

All 8 are **CC0 / public domain** Kaggle datasets (license shown on each pack):

| Pack | Kaggle source | Tables |
|---|---|---|
| Coffee Shop Sales | ihelon/coffee-sales | coffee_sales |
| Pizza Place Orders | mysarahmadbhat/pizza-place-sales (Jan–Mar 2015) | orders, order_details, pizzas, pizza_types |
| Netflix Titles | shivamb/netflix-shows | titles |
| Pokémon Stats | abcsds/pokemon | pokemon |
| World Happiness 2021 | ajaypalsinghlo/world-happiness-report-2021 | happiness |
| Unicorn Startups | deepcontractor/unicorn-companies-dataset | unicorns |
| Summer Olympic Medals | divyansh22/summer-olympics-medals (1996–2008) | medals |
| IMDb Top 1000 | harshitshankhdhar/imdb-dataset-of-top-1000-movies-and-tv-shows | movies |

**Cleaning applied** (so questions test SQL, not parsing): snake_case column names; dates converted to ISO `YYYY-MM-DD` (SQLite compares and `strftime`s these correctly); money text like `$140` / `$604.5M` → numbers in billions; `"142 min"` → `runtime_min`; `"28,341,469"` → integer; empty → NULL; large tables trimmed (pizza to Q1, Olympics to 1996–2008) and unused long text columns dropped (cast, descriptions, poster links). Netflix `duration` was deliberately **left as text** because cleaning it is itself a classic interview question.

**Questions.** 6 per pack (2 Easy, 2 Medium, 2 Hard) = 48, written by hand to mirror real screens: GROUP BY/HAVING, NULL traps, conditional counts, joins across 4 tables, "average of per-order totals", top-N per group, running totals, LAG, COUNT DISTINCT for team events, integer-division traps. Every answer key was **run and verified** against the data (Python sqlite3, then again in-browser with sql.js: 48/48 grade correct).

Each question carries: `level`, `concepts` (guide chapter ids), `prompt`, required `columns`, `solution`, `hint`, `followUp` (what an interviewer would ask next), `ordered`.

## Grading

Ported from Tanner's earlier "Draft Room SQL Screen" prototype and hardened:

1. Run the user's SQL; take the last statement's result.
2. Compare to the answer key's result: same column count, same row count, then row-by-row values (numeric values compared at the answer key's precision with floating-point noise suppressed; text compared exactly; column **names** don't have to match).
3. If values match but order doesn't → "right rows, wrong order". If values match but columns are shuffled → says so.
4. A wrong answer shows targeted feedback plus links to the relevant guide chapters.

## Question generator for any dataset (no AI)

Requirement: the site must work separately from Claude, so questions for live Kaggle loads and uploads are generated by **plain code** (`generateQuestions` in `app.js`):

1. Load each CSV into SQLite, inferring INTEGER / REAL / TEXT per column.
2. Profile every column (distinct count, NULLs, ISO-date detection, id-like names).
3. Assign roles: a **category** (2–40 distinct values, ideally ~8), a second small category, a numeric **measure** (not an id or year), a **label** (name/title-like), a **date**. The richest table becomes the main table.
4. Fill templates that match those roles: row count; breakdown; top 10; average by group with HAVING; above-average subquery; COUNT DISTINCT; CASE pivot; NULL audit; trend by month; top 3 per group (ROW_NUMBER); share of total (window SUM); running total; and, when two tables share a key column, an INNER JOIN count and a LEFT JOIN "orphans" question.
5. **Run every generated answer key** and drop any that error, return no rows, or return > 2,000 rows. Keep at most 3 per level.

This is less creative than hand-written questions, but it's deterministic, free, works offline and can't produce a wrong answer key.

## Guide

16 short chapters (`guide.js`): the interview playbook (how to talk through a question, SQL's order of execution), then SELECT, WHERE, ORDER BY/LIMIT, NULL, aggregates, GROUP BY, HAVING, DISTINCT, CASE, JOINs, subqueries, CTEs, window functions, dates, text. Each has a one-line gist, a short explanation, a runnable example against the built-in data, an **interview trap**, and a **"say it out loud"** line. Chapters open as a side drawer from any question (so you don't lose your place) and also live in their own **Guide** tab with "practice it" links. Tone is deliberately short and friendly, not a textbook.

## Mock interview and readiness scoring

- **Mock:** random Easy + Medium + Hard from one dataset, 25-minute timer. Points: Easy 20, Medium 35, Hard 45. A solved question earns full points for ≤ 2 tries, −10% per extra try (floor 50%), ×0.7 if the hint was used. Verdicts: ≥ 85 Strong hire, ≥ 65 Hire, ≥ 40 Lean no hire, else Not yet. The debrief shows your query, the answer key and the follow-up question. The current mock and latest debrief are saved in browser storage. Refreshing restores the draft, selected question and original deadline. Scoring and history use the dataset and questions selected when the mock began.
- **Readiness (0–100):** 60% concept mastery (per concept: 2+ solved without the answer key = 1, 1 solved = 0.5, tried = 0.15) + 40% average of the last 3 mock scores. The "next step" picks the weakest concept in interview-priority order (GROUP BY, JOIN, WHERE, aggregates, HAVING, NULL, CASE, window…).

These weights are product guesses, good candidates for the course's survey / A/B testing work (e.g. does showing the Guide link after a miss raise second-attempt success?).

## Visual design (from Tanner's two reference images)

Tanner supplied two images: espresso-brown waves in wine, rust and amber with a thin amber line, and the same waves with cream retro "query.sql" windows, a pixel-art amber database, a `>|` prompt and a pixel cursor. The whole site is themed from them so it feels made by a person, not generated.

- **Palette, sampled from the art:** espresso `#261817` page, wine `#5f2731`, rust `#b8532e`, amber `#e39a48`, cream `#f6e3c1` and near-black `#1b0f0f` outlines. The site uses one fixed dark palette with no light/dark switch, because the art only works on the espresso background. Body text is cream on espresso or dark ink on cream, both well above WCAG AA contrast.
- **Hero:** `art/hero.svg`, original vector art drawn for the site in the style of Tanner's waves image (wine, rust and amber hills with a thin amber line). Tanner first got his own PNG behind the headline, but it looked blurry when scaled and the query.sql windows felt out of place, so on 2026-11-30 he asked for art made from scratch. As SVG it is a few KB and razor sharp at any screen size. On phones the hero is plain espresso so the text has room.
- **Retro windows everywhere:** cards, panels, the editor and results look like the windows in the art. Each has a cream face, a 2px dark border, a hard offset shadow and a title bar with three rings and a file name (`question.md`, `results.csv`, `schema.db`, `scorecard.txt` and so on). The file names double as a small joke about what each panel holds.
- **Pixel sprites:** small icons (database, magnifier, terminal, clock, book, trophy, bulb) are drawn in code as SVG rectangles from text grids in `app.js` (`SPRITES` + `px()`). There are no image files, they stay crisp at any size, and they match the pixel database in the art. Each field-guide chapter has its own sprite.
- **Pack icons:** each built-in pack has its own pixel icon, added at Tanner's request: coffee cup, pizza slice, retro TV (Netflix), capture ball (Pokémon), smiley (World Happiness), rocket (Unicorn startups), medal (Olympics) and clapperboard (IMDb). The icons are drawn in the same text-grid format (`PACK_ICON` in `app.js`), so adding a pack's icon is a few lines of characters. Datasets users load themselves get the database icon.
- **Waves:** `waves()` draws SVG hills in wine and rust with the amber line, used as section dividers on the home page, echoing the first image.
- **Two infographics on the home page, both built from real data in the app, not decoration:**
  1. *SQL doesn't run top to bottom*: the logical order of execution (FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT) shown on an actual coffee-pack query, with log-scale bars of rows left after each step (3,636 → 3,547 → 8 → 3 → 1). It teaches the most common interview trap visually.
  2. *What the 48 questions test*: how often each concept appears across the built-in questions, with each bar linking to its guide chapter.
- **Readiness dial:** a 24-segment pixel ring (`dial()`) plus a 20-cell meter instead of a plain progress bar.
- **Type:** Space Mono for headings (retro terminal feel), IBM Plex Sans for reading text (legible at length), JetBrains Mono for code, and Silkscreen for tiny pixel labels (difficulty tags, guide box labels). All are free Google Fonts with system fallbacks.
- **Texture:** a faint SVG noise grain over the backgrounds so flat color areas feel printed rather than digital.

## Site review (2026-11-30)

A full pass at 1280px, 390px and 320px wide, with automated accessibility checks (axe-core), keyboard checks and all 48 answer keys re-graded. There were no console errors and no sideways scrolling at any width. Fixes made:
- Contrast: cream text on the rust labels in the order-of-execution chart was 3.9:1, so the labels now use the darker rust (above 4.5:1). The field-guide drawer's small labels now use the dark muted ink.
- Structure for screen readers: the page body is now a `<main>` landmark and every view has one `<h1>`.
- Keyboard: closing the field-guide drawer returns focus to the button that opened it, and the drawer is marked `aria-modal`.
- Phones: the top nav is one sideways-scrolling row instead of three stacked rows. The 16-chapter contents list is a sideways strip, so the chapter is visible without scrolling past the list, and the current item scrolls into view. The concept-map note no longer collides with its title bar, and the checklist's clock icon hides on narrow screens.

- Storage (added after the review, at Tanner's request): browsers give a site about 5 MB of localStorage. Loaded datasets are only kept if all of them together stay under 3 MB, so there is always room for progress. A dataset that is too big, or doesn't fit, gets a "Heads up" note in the practice view and a "Not saved in this browser" line on its card. Kaggle datasets just re-download next time, and uploads ask you to drop the CSV in again. If progress itself ever fails to save, a one-time banner says storage is full and how to free it.
- Drawer focus trap (also requested): while the field-guide drawer is open, Tab and Shift+Tab cycle only through its controls.

## AI-written questions (2026-12-01)

Tanner asked for dataset-specific questions written by an LLM, so practice and mock interviews feel more like the real thing. They use a free model on OpenRouter, now `nvidia/nemotron-3.5-lightning:free` (see the opt-in note below).

- **Where the key lives.** The site is public and static, so an API key in its code would be readable by anyone. The key lives only in a Cloudflare Worker (`ai-proxy/worker.js`) as a secret. The site calls the Worker, whose URL is in `config.js`. The Worker forwards only to the two free models, only for the QueryReady origin, limits each visitor to 8 requests per 10 minutes, and can cache identical requests in KV to save quota. Tanner chose this over making visitors paste their own key, because it needs no setup from anyone using the site. With `config.js` empty the feature is simply off.
- **What the model sees.** The table names, row counts and every column's type, distinct and NULL counts, example values or ranges, plus 3 sample rows. It never sees the whole dataset. The prompt asks for 8 questions (3 Easy, 3 Medium, 2 Hard) phrased like a hiring manager would ask them, in SQLite, with explicit sorting, tie-breakers and rounding, returned as JSON.
- **Nothing reaches a learner unchecked.** Every answer key is run against the real data before it is shown. A question is dropped if it is not a single SELECT, errors (for example Postgres-only functions), returns no rows, more than 200 rows or only NULLs, has the wrong number of columns, or duplicates another question. To catch unresolved ties, the key is also run on a copy of the data with every table's rows stored in reverse order. If the rows differ, the question is dropped. If only the order differs, it is graded as a set, so a learner is never marked wrong because of an arbitrary tie order. Concept tags are derived from the SQL itself, not trusted from the model, and the prompt text is escaped (only `backticks` become code).
- **Fallback.** The built-in questions are always there, so if the AI fails or is out of quota the learner just sees a message and keeps practicing.
- **Live test (2026-12-01).** The first real run on the coffee pack took about 140 seconds. The model wrote 8 questions, and 7 passed; one was dropped for returning too many rows. So the client now waits up to 4 minutes, shows a running clock, and never retries on the backup model after a timeout, because that would spend a second request from the 50-a-day free quota.
- **Paused, then back as an opt-in (2026-12-01).** Tanner first had the feature taken off the live site (kept on the `ai-questions` branch), then asked for it back with regular questions as the default. Loading a dataset no longer calls the AI at all. Every pack, including the 8 built-in ones, has an optional "Add AI questions" button that adds AI-written questions on top of the built-in ones. This also saves the 50-a-day quota, since only people who want AI questions use it.
- **Faster model.** To fix the slow answers (about 140 seconds with Ultra), Tanner picked `nvidia/nemotron-3.5-lightning:free`. It is the only model the site asks for, so a failure never spends a second request. The client waits up to 3 minutes with a running clock. The Worker's model allowlist includes it, so the Worker had to be redeployed with the new `ai-proxy/worker.js`.
- **Lightning didn't work on the free tier (2026-12-01).** Two real tests with `nvidia/nemotron-3.5-lightning:free` ended at the 8,000-token cap with no answer (`finish_reason: length`), even after the Worker sent `reasoning: { enabled: false }` for it. OpenRouter lists no `reasoning_effort` support for Lightning, so it seems to think until it runs out of room. Tanner chose to stay on Ultra. The Worker still allows Lightning and turns its reasoning off, so switching back is a one-line change in `app.js`.
- **Where it shows up.** The AI questions carry an "AI" tag, and mock interviews prefer AI questions when a pack has them. Added questions are saved in the browser like other progress.

## Decisions log

| Date | Decision | Why |
|---|---|---|
| 2026-11-30 | Start from the Draft Room SQL Screen prototype's engine and grader, don't overwrite it | Proven pieces; keep the original as an earlier prototype for the course story. |
| 2026-11-30 | First built as a Claude artifact, then **moved to a static GitHub Pages site** | Tanner: the product must ship publicly and work without Claude. Artifacts also can't call kaggle.com, a real site can. |
| 2026-11-30 | Keyless Kaggle API from the browser + saved catalog fallback | Verified it works with CORS and no key; a key can't be public. |
| 2026-11-30 | Bundle 8 hand-picked CC0 datasets with hand-written questions | The demo must never depend on a live API; high-quality questions where it matters most. |
| 2026-11-30 | Code-generated questions for other datasets, validated by execution | "Works without Claude"; validation guarantees correct answer keys. |
| 2026-11-30 | Progress in localStorage, no accounts | Least effort, no privacy/security burden. Cross-device sync is a possible later feature. |
| 2026-11-30 | Vendor sql.js instead of a CDN | One less thing that can break during a demo. |
| 2026-11-30 | Redesign around Tanner's art: retro windows, pixel sprites in code, waves, two data infographics | Matches his brand images; inline SVG means no extra requests or build step. |
| 2026-12-01 | AI questions through a Cloudflare Worker that holds the OpenRouter key | A public static site can't hide a key; the Worker keeps it secret and needs no setup from visitors. Every AI answer key is still checked against the data. |

## Running it locally

Any static server works (the WebAssembly file won't load from `file://`):

```
python3 -m http.server 8000
# open http://localhost:8000
```

## Ideas not built yet

- Cross-device progress (needs accounts + a database, e.g. Supabase).
- More dialects (Postgres via PGlite) so users can practice the syntax their target company uses.
- Company-style question sets ("product analytics", "marketing", "finance").
- Analytics events for the course experiments (A/B test hint timing, guide prompts).

## Accounts with Supabase (2026-12-01)

Tanner asked for accounts so people keep their progress across devices. Chose **Supabase** (free, works from a static
GitHub Pages site, row-level security) over Firebase (equally viable, Google tooling) and the Cloudflare Worker plus a
database (we would have had to build sign-in and password security ourselves).

- Sign-in is email + password, with "Confirm email" turned off in Supabase because the free built-in email sender
  allows only a few emails per hour. "Forgot password" sends a reset link (PKCE flow, so it opens in the same browser).
- Guest mode is unchanged. On sign-in, local progress is merged into the account. Every save is debounced 2.5 s,
  pulls the account copy, merges, then upserts, so two devices never overwrite each other. Merge only grows progress
  (solved stays solved, mocks/reads/AI questions are unioned, local drafts win).
- Synced: `S.q`, `S.mocks`, `S.reads`, `S.ai`, `S.drafts`. Not synced: loaded Kaggle CSVs (too big), the running mock.
- Sign out clears personal progress from the browser (shared computers) but keeps loaded datasets.
- "Reset all progress" while signed in also clears the account copy. "Delete my account" calls the
  `delete_my_account()` SQL function, which deletes the auth user and cascades to the progress row.
- supabase-js 2.49.4 UMD is vendored in `vendor/supabase.js` (MIT, see `vendor/supabase-js-LICENSE`).
- Setup steps and the SQL live in `supabase/`. Empty `QR_ACCOUNTS` in `config.js` turns the feature off.
