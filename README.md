# SchoolSoft+ Developer

The developer site for [SchoolSoft+](https://ssp.elias4044.com). Built with Next.js 16, React 19, Tailwind CSS 4, and Geist.

## Run locally

Use Node.js 20.9 or newer and npm.

```sh
npm ci
npm run dev
```

Other commands:

```sh
npm run lint
npm test
npm run build
npm start
```

On Windows, use `npm run dev -- --webpack` if Turbopack cannot create its required filesystem links.

## Documentation source

All reference content comes from [`elias4044/schoolsoftplus`, branch `main`, directory `docs/`](https://github.com/elias4044/schoolsoftplus/tree/main/docs). This site does not maintain a second copy of the reference.

- Add `.md` or `.mdx` files anywhere beneath `docs/`. Nested folders become nested routes; README indexes supply the navigation structure.
- `docs/README.md` becomes `/docs/README`; `docs/api/auth.md` becomes `/docs/api/auth`.
- The `/docs` home introduces the backend with a reading path, an authenticated-request example, topic guides, and reference shortcuts. Header dropdowns lead to guides, API domains, and contract groups. The reader sidebar shows only the current section or domain.
- API and contract catalogs live at `/docs/reference/api` and `/docs/reference/contracts`, with topic-specific subpaths. API routes can be filtered by HTTP method; longer reference lists load 16 results at a time. Global search opens with the search control or Ctrl/Cmd K.
- Guide labels, descriptions, and order come from links in `docs/README.md`. Route paths, methods, and domain groups come from the route-index table. Contract labels and module groups come from the contract README. New files remain discoverable even before an index links to them.
- The sidebar collapses reference sections and expands the active topic. Search matches titles, descriptions, groups, paths, and HTTP methods. Breadcrumbs, adjacent-document links, and page contents help readers stay oriented.
- GitHub Flavored Markdown supports tables, task lists, fenced code, and automatic links. Frontmatter is omitted from the rendered body. MDX is rendered as Markdown; JavaScript, JSX components, and raw HTML are not executed.
- Relative Markdown links point to local document routes. Relative images and other files resolve against the same repository commit. Heading links have stable IDs with suffixes for duplicates.
- The homepage, docs, raw Markdown, and both agent endpoints share the `schoolsoft-docs-snapshot` cache tag. On a documentation push, each URL regenerates on its next visit. New documents can render on demand without a redeploy.
- The snapshot and routes have a 24-hour fallback. This is request-driven. A first visit after expiry can receive the previous version while the cache refreshes.
- "Check for updates" reads the published revision via `HEAD /llms.txt` and refreshes the reader if it differs. Visitors cannot purge the cache.
- Markdown bodies are cached by Git blob SHA across revisions. The complete reference is cached by commit and canonical origin. Bump the bundle cache version when changing its output format.
- The reader reuses the parsed Markdown tree for headings and rendering. Navigation lists and in-document links skip automatic prefetch. Adjacent documents still prefetch.
- A failed HTML regeneration throws so it cannot publish a long-lived error page. If GitHub is unavailable during an uncached build, retry the build after restoring access.
- The previous `/docs/ssp-node`, `/docs/schoolsoft-api`, `/docs/ssp-routes`, and `/docs/auth-v2` URLs remain entry points until matching upstream documents exist. Other missing document paths show the not-found page when the index is available. Next.js streamed responses use HTTP 200 with `noindex` metadata for these pages.

The source is public, so no token is required. For higher GitHub API limits, set an optional `GITHUB_TOKEN` in the server environment. It is never sent to the browser. Each upstream request has an eight-second timeout.

## Activate event-driven updates

1. Generate a random secret (for example, `openssl rand -hex 32`). Save it as the server-only production variable `DOCS_WEBHOOK_SECRET` in Vercel and deploy this version. Use a separate secret from `GITHUB_TOKEN`.
2. In [schoolsoftplus webhook settings](https://github.com/elias4044/schoolsoftplus/settings/hooks), add an active webhook for **Just the push event**. Select `application/json`, enable SSL verification, use the same secret, and set the payload URL to `https://developer.ssp.elias4044.com/api/docs/webhook`.
3. Check Recent Deliveries. A signed ping returns 204. A push to `main` touching `docs/` normally returns 200. After the next docs push, compare `X-Docs-Revision` on `/llms.txt` and `/llms-full.txt` with the published commit. Redeliver a failed push after fixing the configuration.

The endpoint checks the HMAC-SHA256 signature on the original request body. Missing configuration returns 503 and invalid signatures return 401. Other branches, other repositories, ordinary non-docs pushes and already published revisions return 204. Force pushes and incomplete change lists trigger a conservative refresh. The next reader loads GitHub main, so an older delivery cannot roll back content. Without a webhook, the daily fallback still runs on demand.

## AI-readable documentation

- `/llms.txt`: a categorized Markdown index with links to every source document.
- `/llms-full.txt`: the complete reference from one indexed commit. If any document is unavailable, it returns 503 rather than presenting an incomplete bundle as complete.
- `/docs/raw/<document-slug>.md`: an individual Markdown document, with source revision and provenance. For example, `/docs/raw/backend/authentication.md`.
- Every reader page provides Copy for AI, Copy Markdown, Copy page link, and Open as Markdown actions. HTML metadata advertises the Markdown alternate.

Agent responses include an `X-Docs-Revision` header. Relative links inside document bodies resolve against the original source location, included above each document. `NEXT_PUBLIC_SITE_URL` can override the canonical documentation origin for preview deployments; its default is `https://developer.ssp.elias4044.com`.

## Structure

- `app/page.tsx`: developer landing page.
- `app/docs/[[...slug]]/page.tsx`: documentation index and reader.
- `lib/docs.ts`: GitHub loading, indexing, relative-link handling, and headings.
- `lib/docs-metadata.ts`: README-derived guide order, endpoint methods, and contract labels.
- `components/DocNavigation.tsx`: searchable, collapsible navigation with the active branch expanded.
- `components/DocsUpdates.tsx` and `app/api/docs/webhook/route.ts`: published revision check and signed cache invalidation.
- `components/MarkdownContent.tsx`: safe Markdown rendering.
- `components/DocSearch.tsx`: client-side document filtering.
- `components/SourceTools.tsx`: copyable setup and repository metadata.
- `app/globals.css`: SchoolSoft+ inspired tokens, responsive layouts, and reduced-motion behavior.
- `scripts/docs.test.mjs`: documentation source and navigation checks.
