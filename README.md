# FrontierMinds

Free interactive learning paths for Data Engineering with AI, Actuarial Exam P and Salesforce & AI Development, built with Next.js, TypeScript and React. Snowflake appears as an optional warehouse in the Data Engineering path; financial mathematics remains on hold.


## Grocery Price Watch (CSV-driven)

The community grocery feature uses **exactly two user-supplied CSV files**,
stored as seed inputs in \`data/grocery/\`:

- \`wpb_grocery_prices.csv\` — 482 advertised rows, 25 original columns.
- \`wpb_grocery_stores.csv\` — 22 locations, 12 original columns, including
  the provided Bravo store at 5011 Broadway, West Palm Beach, FL 33407.

The product-to-location relation is \`chain + flyer_id\` (a flyer may cover
several stores). Comparisons are generated from \`compare_item\` and
\`price_per_compare_unit\` and show \`match_note\` alongside the price.
Rows without \`compare_item\` are listed on store pages only. The default
geographic filter is \`palm_beach_county=yes\`. Current offers require
\`valid_from <= today <= valid_to\` (Florida time); archives preserve older
rows. All prices display \`price_type\` and \`membership_required\`.

Public pages are server-rendered, indexed by sitemap/robots and accompanied
by read-only JSON at \`/api/grocery-prices/current\`.
The private \`/admin/grocery-prices\` accepts the two exact CSV formats in
one atomic batch, maintains drafts, and requires an explicit publish action.

**Read [the Supabase setup guide](supabase/GROCERY_SETUP.md) before launch.**
Apply migrations \`202611250001\` and \`202611250002\` in order. The optional
\`supabase/seed_grocery_20261125.sql\` loads the original CSV values as
an unpublished draft. The site does not run migrations on deployment or
publish anything before administrator approval.

## Comunidad

- `/comunidad/uscis`: guía independiente en español para aprender a consultar el estatus, usar myUSCIS, interpretar mensajes y tiempos, actualizar dirección y reconocer estafas. Incluye un recorrido interactivo y estados de muestra sin formularios ni datos reales; los trámites se hacen únicamente en USCIS.gov. Las fuentes y fecha de revisión están en `src/content/uscis-guide.ts`.

`/comunidad` adds Spanish resource guides for West Palm Beach families, editorial posts, private email feedback, topic-level Analytics events, and AI-assisted preparation using reviewed guides. The existing courses remain available. See [COMMUNITY.md](COMMUNITY.md) for posting instructions, Analytics setup, email behavior, and AI deployment details.

The homepage features a new Data Engineering field guide alongside the existing actuarial and Salesforce courses and Spanish community resources. Choosing a deductible carries it into the full actuarial lab. The fair-coin explorer is available under Learning paths. Course counts come from the catalog.

## Run locally

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. Set `OPENAI_API_KEY` in `.env.local` to enable the AI tutor. Lessons, simulations, and practice work without an AI key.

For the live activities, set the server-only `OPENAI_API_KEY` in the Vercel project's Production environment and redeploy. The school rehearsal provides a preset bilingual follow-up and the Salesforce lab includes case-specific hints when live coaching is unavailable.

## Validate

```sh
npm test
npx tsc --noEmit
npm run build
```

The existing layout downloads Geist fonts during builds. In environments requiring system CA certificates, use `NEXT_TURBOPACK_EXPERIMENTAL_USE_SYSTEM_TLS_CERTS=1 npm run build`.

## Learning paths

- `/courses/exam-p`: six chapters and an optional readiness refresher.
- `/courses/exam-p/practice`: mixed sets and timed exam practice.
- `/courses/exam-p/reference`: linked formula reference.
- `/courses/data-engineering`: nine lessons in three chapters, covering Fivetran ingestion, Bronze/Silver/Gold modeling, DuckDB, AI-assisted dbt reviews, grounded analysis and local PDF reporting.
- `/courses/data-engineering/labs/medallion`: an interactive synthetic pipeline you can run without login, external data, a warehouse, AI API key, or paid services. Download the CSV, switch validation rules, reconcile Gold metrics and print the fictional summary as a PDF.
- `/courses/salesforce`: 12 lessons across two chapters: six applied foundations lessons and a six-lesson AI-assisted Salesforce development/deployment path. Includes sample Apex/HTTP mocks, Salesforce CLI validation examples, change inventories, practice labs, and release checklists.
- `/comunidad/practicar-llamada-escuela`: Spanish and English school-call rehearsal with audio, optional AI follow-up, and a copyable script.
- `/courses/salesforce/labs/email-to-case`: a three-case acknowledgment simulator with rule traces and an optional AI coach, also available inside lesson 2.1.
- `/courses/exam-p/labs/deductible` compares weighted contract payments with paired Monte Carlo samples. Learners train a linear regression on three loss sizes, test it on a held-out loss, and audit a sample AI calculation.
- `/courses/salesforce/labs/response-review` lets learners rank records with local TF-IDF search and review three fictional agent drafts against case evidence. Both new labs work in the browser without credentials.
- `/courses/{course}/study`: saved progress, topic accuracy, and mistake review.

Progress saves in the current browser, separately for each course. It does not sync between devices. Timed exams use a stored absolute deadline and keep running when the page is closed. This is a learning tool, not an official SOA exam or pass predictor. Salesforce activities include local case simulations and manual practice-org labs; the application does not connect to Salesforce or deploy changes. Data Engineering labs run locally in the browser and are not connected to Fivetran, Claude, Codex or Snowflake; these external tools are optional and subject to their own pricing. The completely free hands-on path uses DuckDB, dbt-duckdb and ReportLab. Code snippets and CLI examples are educational and are not executed by the app.

## Content structure

`src/content/catalog.ts` connects course metadata and question banks. New lessons are data in `src/content/{course}/lessons.ts`; the original Exam P questions live in `src/content/exam-p/problems.ts`. Shared learning components are in `src/components/learning`. Existing Exam P lesson pages and simulators are preserved. Legacy `/chapter/...` URLs redirect to their course-specific equivalents.

See [PROGRESS.md](PROGRESS.md) for current coverage, scope, and remaining work.


## Historical grocery analysis

`/admin/grocery-prices/inteligencia` provides protected, descriptive historical
price changes with supermarket/product filters, source links, offer validity,
unit prices, percentage changes and shared store coverage. Exact product and
promotion conditions must match; duplicated flyers do not increase evidence.
`/comunidad/precios/inteligencia` explains the research to the community.

Current listings and the store directory select the latest snapshot per flyer
and physical location, allowing partial historical batches without hiding other
supermarkets. The five prepared batches in `data/grocery/history/` add 390 source
rows and preserve the original 482. Deploying code does not import these files;
use the authenticated editor to stage, inspect and publish them. See
[research details](research/market-intelligence/README.md) for reproducibility,
validation, matching limitations and the import sequence.

### Tengo $10 · public grocery lists

`/comunidad/precios/tengo-10` serves Spanish shopping lists with city, budget and pantry filters. Each dated list has a canonical HTML page, quantities, advertised prices, participating branches and flyer references. WhatsApp links and printing use the displayed list.

Agents can GET `/api/grocery-prices/tengo-10` for current lists, or pass `?lista=<id>` for a dated edition and its current or archived status. Amounts ending in `_cents` are USD cents. The feed gives the full advertised subtotal before pantry adjustments. Each list's `url` is the citation page; each store's `source_page` is the corresponding published branch archive. `/api/grocery-prices/current` also includes the source page, date, promotion notes and normalized unit-price definition. The grocery home page and XML sitemap link to the HTML content.

The reviewed ingredient selections live in `src/lib/grocery/meal-catalog.ts`. A new published flyer can qualify automatically when all reviewed products, sizes, units and conditions still match at the same branch and the full subtotal is at most $10. Review changed descriptions or conditions against the flyer before editing the catalog. Older links remain labeled as archived after expiration or replacement. Run `node --test tests/grocery-meals.test.cjs` for the price, completeness and expiration checks.
