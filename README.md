# Verdbench

A bilingual (Vietnamese-first, English) hub of developer tools that run **100% in the browser** — no backend, no uploads.
Built with Next.js (App Router), React 19, Tailwind v4 and shadcn/ui on `@base-ui/react`.

> This repo uses a recent Next.js with breaking changes. Read `node_modules/next/dist/docs/` before changing framework-level code (see `AGENTS.md`).

## Development

```bash
npm install
npm run dev          # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run lint` | ESLint (CI requires zero warnings) |
| `npx tsc --noEmit` | Type check |
| `npm test` | Vitest unit tests (pure logic, registry/docs/translation consistency, share-link schemas) |
| `npm run test:e2e` | Playwright against the production build: every route, every dropdown, axe accessibility (light + dark), phone viewport |
| `npm run test:e2e:visual` | Visual regression (per-platform baselines, see below) |
| `npm run analyze` | Next.js bundle analyzer |
| `npm run vendor` | Copies the in-browser AI runtime (Transformers.js + ONNX wasm) from `node_modules` into the git-ignored `public/vendor/` (runs automatically before `dev` and `build`; needs dev dependencies installed) |
| `npm run new-tool -- …` | Scaffold a complete new tool (see below) |

Playwright needs a browser. Locally you can reuse Edge/Chrome: `PW_CHANNEL=msedge npm run test:e2e` (build first with `npm run build`).
CI installs Chromium itself.

## Adding a tool

```bash
npm run new-tool -- --id slug-maker --vi "Tạo slug" --en "Slug Maker" \
  --desc-vi "Mô tả ngắn" --desc-en "Short description" --category Text --icon Hash --related json-formatter
```

This creates the page, component (+ typed `*.strings.ts` vi/en dictionary), pure logic module with a unit test and a docs
skeleton, and registers the tool in `tools-registry.ts`, `translations.ts`, `tool-relations.ts`, `tool-docs/index.ts` and
`share-schemas.ts`. The skeleton docs contain `TODO` markers: **`npm test` fails until they are replaced**, so a half-finished
tool cannot ship. Keep UI logic out of components (put it in `src/lib/<id>-utils.ts`) so it can be unit-tested.

Conventions worth knowing:

- Shared building blocks live in `src/components/shared/` (`CopyRow`, `SegmentedControl`, `DownloadButton`, `RichText`) and
  `src/lib/` hooks: `useCopy` (clipboard + toast), `useDownload` (save a file + toast) and `useTextFileDrop`
  (`<textarea {...fileDrop} />` accepts a dropped text file; binary or >5 MB files are refused).
- UI text goes in a typed `*.strings.ts` dictionary next to the component (`defineToolStrings` + `useToolStrings`). Put
  `{name}` placeholders in the string and fill them with `fmt(ui.key, { name })`; a unit test checks that vi and en use the
  same placeholders. Long-form pages (about, privacy, terms, shortcuts) use `RichText` for `**bold**`, `` `code` `` and `[links](/path)`.
- SEO: tool pages are client components, so each tool folder has a `layout.tsx` that exports `toolMetadata("<id>")`
  (title, description, canonical, Open Graph, Twitter; created by `npm run new-tool`, and a unit test fails without it).
  Static pages use `pageMetadata({ title, description, path })` from `src/lib/seo.ts`. The public origin comes from
  `NEXT_PUBLIC_SITE_URL` (inlined at build time — set it in the host's environment before building).
- No `eval` / `new Function` anywhere (the CSP forbids it), so libraries that compile code at runtime (e.g. Ajv) cannot be used —
  see `json-schema-validator-utils.ts` for an interpreter-style alternative.
- `ShareButton` puts tool state in the URL hash (deflate-compressed, never uploaded) and remembers it in `localStorage`.
  Incoming state is validated against `SHARE_SCHEMAS[persistKey]` before it reaches the tool.
- Anything that depends on the current time, timezone or locale must not render during SSR (`useIsClient`), otherwise hydration fails.
  The e2e suites run the browser in a different timezone/locale than the server on purpose to catch this.
- Heavy dependencies must be loaded on demand (dynamic `import()`), see `ai-tokenizer-utils.ts` and `json-to-code-utils.ts`.
  Only register the highlight.js languages you need in `src/lib/highlight.ts`.

## Visual regression baselines

Screenshots are platform-specific (`*-win32.png` locally, `*-linux.png` in CI). To create/refresh the Linux ones that CI compares
against, run the **Update visual baselines** GitHub workflow on your branch; CI starts gating on them once they exist.

## Security & privacy

- A Content-Security-Policy and other security headers are set in `next.config.ts`. If you enable analytics/ads via
  `NEXT_PUBLIC_GA_MEASUREMENT_ID` / `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID`, their hosts are allowed automatically; nothing else is.
- Errors are kept in a local log only. Anonymous reporting exists but is **off unless** `NEXT_PUBLIC_ERROR_REPORT_URL` (https) is set
  *and* the visitor ticks a consent box; it never includes tool input. See `src/lib/error-report.ts` and `.env.example`.
- `/verify-privacy` lets a visitor check the "nothing leaves your browser" claim themselves: it reads this page's real CSP
  header, groups the requests the page made by origin, and tries a request to a forbidden host (the CSP must block it).
  Its e2e test (`e2e/tools-v15.spec.ts`) fails if the CSP stops blocking unknown hosts.
- Production dependencies are audited in CI (`npm audit --omit=dev`); Dependabot proposes updates weekly.
