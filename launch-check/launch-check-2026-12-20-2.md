# Launch check - Verdbench (devtools-hub) - 2026-12-20 (run 2)

> Not legal advice. Checks follow: VN Law on Personal Data Protection 91/2025/QH15 + Decree 356/2025/ND-CP, Advertising Law 75/2025/QH15 + Decree 342/2025/ND-CP (see references/legal-basis.md, last verified 2026-12-20).

Commit: 9d311c5 (+ 45 uncommitted files, including the fixes below) · Branch: Update/V1 · Uncommitted changes: yes
Site type: app · Personal data: none collected by forms · Visitors: Vietnam · Runtime: http://localhost:3100 (production build), Playwright + Microsoft Edge

## Summary
Pass 10 · Fail 0 (Blockers 0, Advisories 0) · Needs human 3 · N-A 7 (10 + 0 + 3 + 7 = 20)

No blocker found by these checks. Compared with the first report of today: the blocker (#12) and the advisory (#16) are fixed, #3 is now consistent with the measured cookie.

## Items
| # | Item | Status | Evidence | Fix |
|---|------|--------|----------|-----|
| 1 | Privacy policy | Pass | `/privacy-policy` HTTP 200; linked from `site-footer.tsx:77`, `app-sidebar.tsx` | Owner or lawyer reads the text |
| 2 | Terms of use | Pass | `/terms` HTTP 200; linked from `site-footer.tsx:91` | As above |
| 3 | Cookie policy | Pass | Section "2. Sử dụng Cookie và Local Storage" now names the only cookie, `sidebar_state` (1 year, first party, interface only), and says there are no advertising or tracking cookies (`privacy-content.strings.ts`, s2Intro and s2Card1, both languages). Runtime cookies after 7 pages: exactly `sidebar_state` (`e2e/launch.spec.ts` checks it) | Legal adequacy: Needs human (listed below) |
| 4 | Refund / return policy | N-A | Nothing is sold | - |
| 5 | Only necessary data collected | N-A | No personal-data form (`grep "<form" src`: search box in `not-found.tsx`, pipeline name field) | - |
| 6 | Consent checkbox on forms | N-A | Same | - |
| 7 | Purpose stated before collecting | N-A | Same | - |
| 8 | Way to request deletion | N-A | Nothing personal is held by the site; browser data is cleared by the sidebar button and the History menu | - |
| 9 | Third-party tracking disclosed | N-A | No tracker or ads loader in `src`/`public`; 0 third-party requests on 7 pages. The policy no longer describes AdSense or DoubleClick cookies; section 3 now says no ads and no tracking code are loaded, and discloses the one exception: the OCR and Embeddings tools download model files or language data from jsDelivr, projectnaptha.com and Hugging Face when used (hosts seen in `next.config.ts` CSP and `public/workers/embeddings.worker.js`) | Keep section 3 in step with reality; re-run before turning on GA/AdSense |
| 10 | Image licences | Needs human | Git history: `icon.svg` added by the repo owner in cde34a3 (2026-10-01), the two PNGs in fb4ebd8 (2026-10-03); the PNGs are within 1% in size of a fresh render of `icon.svg` (27,868 vs 27,702 bytes at 192 px; 135,755 vs 134,847 at 512 px), so they are renders of the owner's own SVG. Own assets only: `public/icon.svg`, `public/icons/icon-192.png`, `icon-512.png`, generated `opengraph-image.tsx`, `apple-icon.tsx`; fonts via `next/font/google` (self-hosted at build) | One yes from the owner: the logo design is your own work |
| 11 | No fake reviews | Needs human | No testimonial, rating or review block in `src`, `public` or the README (the only `rating` is sample JSON in `json-formatter.tsx:33`) | Confirm none exist elsewhere |
| 12 | No unsubstantiated superlatives | Pass | Fixed: `about-content.strings.ts` tech6 now "Kiểm tra kiểu dữ liệu chặt chẽ với TypeScript strict" (EN: "Strict TypeScript type checking"); `changelog-data.ts` and `changelog-en.ts` no longer say "exact"; `terms-content.strings.ts:22` now "thuộc về bạn" (EN "belongs to you"). `e2e/launch.spec.ts` keeps them out. What is left: privacy promises ("tuyệt đối không bao giờ được gửi lên máy chủ" in `privacy-content.strings.ts:12`, and the About meta description) are backed by `/verify-privacy` and by the runtime result; the Terms line `terms-content.strings.ts:27` is a disclaimer ("no warranty of absolute accuracy") | Validity of the privacy promises stays with the owner |
| 13 | Real business information | Pass | The Privacy Policy (s7) and the Terms (s9) now name the operator, Lê Nguyễn An Ninh (the git author of the repo), with Telegram `@LOLISUKI18`, in both languages; `e2e/launch.spec.ts` checks it. No address or tax code: the site is run by an individual and sells nothing | Remove the name if you do not want it public; add an address only if the lawyer asks |
| 14 | Alt text | Pass | All `<img>` have `alt`; the OCR preview alt is now translated (`image-ocr.strings.ts`, `ocr-drop-zone.tsx:69`) | - |
| 15 | Contrast | Pass | Edge computed styles, light and dark, `/json-formatter` and `/privacy-policy`: min 5.17:1 (need 4.5; headings 3) | Placeholder text not sampled |
| 16 | Forms usable by keyboard | Pass | Added a focus ring to the four boxed output areas without one (`env-example.tsx`, `env-json-converter.tsx`, `json-csv-converter.tsx`, `data-format-converter.tsx`). Crawl of all 62 tool pages in Edge: every visible textarea, input, select and contenteditable changes style on keyboard focus on itself or an ancestor (0 without). `e2e/launch.spec.ts` asserts the `.env.example` box shows a ring | `ui/command.tsx`, `ui/dialog.tsx` and `ui/dropdown-menu.tsx` containers (`outline-none` on non-input panels) were not crawled; their items take focus through cmdk/base-ui |
| 17 | Buttons name the action | Pass | No icon-only `<Button size="icon…">` without `aria-label`; sample only | Full audit: `qa-accessibility-auditor` |
| 18 | Banner blocks tracking until consent | N-A | No non-essential tracker; 0 third-party requests and only `sidebar_state` set on first load; no banner needed | Mandatory before enabling GA/AdSense |
| 19 | Law of the visitors' region | Needs human | Vietnam only; items 5-9, 18 N-A or Pass. A fact sheet and six questions for the lawyer are in `launch-check/legal-brief-for-lawyer.md` | Lawyer sign-off on Law 91/2025 and Decree 356/2025 for a browser-only site |
| 20 | Re-check after each major update | Pass | This is the second report; compared below | Re-run before enabling `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID` or `NEXT_PUBLIC_ERROR_REPORT_URL`, and after production headers/CDN are in place |

## BLOCKERS (fix before public)
None among the applicable items.

## ADVISORIES
None.

## Needs human
- #10 Image licences: one yes that the logo is your own design (history and renders already support it).
- #11 Testimonials: confirm none exist outside the site.
- #19 Regional duty: send `launch-check/legal-brief-for-lawyer.md` to a lawyer; fill its three `[Cần bổ sung]` lines (hosting, server logs, plans for GA/AdSense) first.
- The History wording in the privacy page (`s2Card3`) and the new section 3: read them once.
- Legal adequacy of every policy page.

## Not checked
- Production domain, headers, CDN and any tag manager: only a local production build was tested.
- OCR and Embeddings were not run in a browser to count their real downloads; the hosts come from the code and the CSP.
- Contrast: two pages, six element kinds, no placeholder or disabled text.
- Focus: the base panels in `ui/command.tsx`, `ui/dialog.tsx`, `ui/dropdown-menu.tsx` were not crawled.
- English pages: text scans cover both languages; the runtime ran in Vietnamese.
- Optional error-report endpoint: off, not tested while enabled.

## Re-run (item 20)
Previous report: `launch-check/launch-check-2026-12-20.md` (commit 9d311c5, before the fixes)
- New: none
- Regressed (Pass to Fail): none
- Fixed: #12 (Fail to Pass), #16 (Fail to Pass), #3 (Needs human to Pass), #13 (Needs human to Pass), #20 (Needs human to Pass)
- Unchanged: 15 (Pass 5: #1, #2, #14, #15, #17; N-A 7; Needs human 3: #10, #11, #19)
- Commits between the reports: none (both at 9d311c5; the fixes are uncommitted)
- Also found while fixing: the OCR/Embeddings model downloads were missing from the policy (now disclosed).
