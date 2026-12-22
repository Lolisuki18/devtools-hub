# Contributing to Verdbench

Thanks for helping! Bug reports, fixes, translations and new tools are welcome, in **English or Vietnamese**.

*Bạn có thể viết issue và pull request bằng tiếng Việt.*

## Reporting a bug or suggesting a tool

Open an issue. For a bug, include the tool, the exact input, what you expected, what you got, and your browser and OS.
**Remove real tokens, passwords and personal data from the input first.**

Security problems do not go in a public issue: see [SECURITY.md](SECURITY.md).

For a new tool or a large change, open an issue before writing code, so we can agree on it first.

## Ground rules

- **User input stays in the browser.** No backend calls, analytics or third-party scripts.
- **Both languages.** UI text, tool documentation and changelog entries need Vietnamese and English.
- **No `eval` / `new Function`.** The Content-Security-Policy blocks them.
- **New dependencies need a reason.** Say in the pull request why existing code is not enough, and load heavy ones on demand.

## Setup

You need Node.js 22 (the version CI uses).

```bash
npm ci
npm run dev          # http://localhost:3000
```

No environment variables are required. This project uses a recent Next.js with breaking changes: read [AGENTS.md](AGENTS.md)
before changing framework-level code.

To add a tool, start from the generator: see [Adding a tool](#adding-a-tool).

## Before you open a pull request

```bash
npx next typegen
npx tsc --noEmit
npm run lint -- --max-warnings 0
npm test
npm run build
npm run budget
npm run test:e2e
```

`npm run test:e2e` uses the production build, so run it after `npm run build`. It needs a browser: run
`npx playwright install chromium` once, or set `PW_CHANNEL=msedge` (or `chrome`) to use the one you have. The full suite takes
several minutes; while working, run one file with `npm run test:e2e -- e2e/<file>.spec.ts`. CI runs everything on every pull request.

## Pull requests

- Keep each one to a single topic, and explain what was wrong or missing and how you checked the change.
- Fixing a bug? Add a test that fails without the fix.
- Changing how something looks? Attach before and after screenshots, including a phone-sized one.
- For a change users will notice, add a changelog entry in both `src/app/changelog/changelog-data.ts` (Vietnamese) and
  `changelog-en.ts` (English). If you only speak one of the languages, say so and we will help with the other.
- Commit messages follow the style already in the history: `feat: …`, `fix: …`, `docs: …`.

## Commands

| Command | What it does |
| --- | --- |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run lint` | ESLint (CI requires zero warnings) |
| `npx tsc --noEmit` | Type check |
| `npm test` | Vitest unit tests (pure logic, registry/docs/translation consistency, share-link schemas) |
| `npm run test:e2e` | Playwright against the production build: every route, every dropdown, axe accessibility (light + dark), phone viewport |
| `npm run test:e2e:visual` | Visual regression (per-platform baselines, see below) |
| `npm run analyze` | Next.js bundle analyzer |
| `npm run budget` | Fails if a route's first-load JS grows more than 10% over `bundle-budget.json` (`node scripts/bundle-budget.cjs --update` records a new baseline after a deliberate change; run `npm run build` first) |
| `node scripts/price-staleness.cjs` | Reports AI model prices in the tokenizer that have not been re-checked recently (also run every Monday by the `price-reminder` workflow) |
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
  Incoming state is validated against `SHARE_SCHEMAS[persistKey]` before it reaches the tool. The same component also owns the
  **History** menu (last 10 inputs per tool, `src/lib/input-history.ts`; tools that hold secrets are listed in `SENSITIVE_HISTORY_KEYS`
  and never save history) and the **Undo** toast shown when a tool's content is almost entirely cleared.
- `ToolLayout` wires the shared shortcuts: a button marked `data-primary-action` runs on Ctrl/⌘+Enter, the toolbar's Copy button on
  Ctrl/⌘+Shift+Enter, and both show the shortcut as a tooltip.
- Contact details (Telegram handle, link, QR code) live in `src/lib/contact.ts` and `src/components/shared/telegram-contact.tsx`; change them
  there, not in each page. The operator named in the privacy policy and terms is in their `*.strings.ts` files.
- Per-tool share images come from `src/app/og/[id]/route.tsx` (English text only: the built-in font has no Vietnamese diacritics);
  `toolMetadata` points each tool at its own image, other pages use `src/app/opengraph-image.tsx`.
- Work that can block the UI (regex, big diffs) goes in a Web Worker created with
  `new Worker(new URL("./workers/x.worker.ts", import.meta.url))`; the CSP allows `worker-src 'self' blob:`.
- On touch screens, small controls need a hit area of at least 24px: use the `pointer-coarse:` Tailwind variant to enlarge them.
- Changelog entries go in `src/app/changelog/changelog-data.ts` (Vietnamese) and `changelog-en.ts` (English); the counts must match and the
  English text must not contain Vietnamese letters outside backticks.
- Anything that depends on the current time, timezone or locale must not render during SSR (`useIsClient`), otherwise hydration fails.
  The e2e suites run the browser in a different timezone/locale than the server on purpose to catch this.
- Heavy dependencies must be loaded on demand (dynamic `import()`), see `ai-tokenizer-utils.ts` and `json-to-code-utils.ts`.
  Only register the highlight.js languages you need in `src/lib/highlight.ts`.

## Visual regression baselines

Screenshots are platform-specific (`*-win32.png` locally, `*-linux.png` in CI). To create/refresh the Linux ones that CI compares
against, run the **Update visual baselines** GitHub workflow on your branch; CI starts gating on them once they exist.

## Pre-launch checks

`e2e/launch.spec.ts` guards the results of the web-launch checklist (legal pages, cookies and third parties, claims): no third-party requests, only the `sidebar_state` cookie, a privacy
policy that matches what the site does, and no absolute accuracy promises. Re-run the checklist before turning on analytics, ads or error reports.

## How privacy is enforced

- A Content-Security-Policy and other security headers are set in `next.config.ts`. If you enable analytics/ads via
  `NEXT_PUBLIC_GA_MEASUREMENT_ID` / `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID`, their hosts are allowed automatically; nothing else is.
- Errors are kept in a local log only. Anonymous reporting exists but is **off unless** `NEXT_PUBLIC_ERROR_REPORT_URL` (https) is set
  *and* the visitor ticks a consent box; it never includes tool input. See `src/lib/error-report.ts` and `.env.example`.
- `/verify-privacy` lets a visitor check the "nothing leaves your browser" claim themselves: it reads this page's real CSP
  header, groups the requests the page made by origin, and tries a request to a forbidden host (the CSP must block it).
  Its e2e test (`e2e/tools-v15.spec.ts`) fails if the CSP stops blocking unknown hosts.
- Production dependencies are audited in CI (`npm audit --omit=dev`); Dependabot proposes updates weekly.

## License

By contributing, you agree that your contribution is released under the [MIT License](LICENSE).
