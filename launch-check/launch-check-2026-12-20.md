# Launch check - Verdbench (devtools-hub) - 2026-12-20

> Not legal advice. Checks follow: VN Law on Personal Data Protection 91/2025/QH15 + Decree 356/2025/ND-CP, Advertising Law 75/2025/QH15 + Decree 342/2025/ND-CP (see references/legal-basis.md, last verified 2026-12-20). EU/UK and California were not requested.

Commit: 9d311c5 · Branch: Update/V1 · Uncommitted changes: yes (34 files)
Site type: app (browser-only developer tools) · Personal data: no forms collect any; contact is a Telegram link · Visitors: Vietnam · Runtime: http://localhost:3100 (`npm run start`, production build), Playwright + Microsoft Edge

## Summary
Pass 5 · Fail 2 (Blockers 1, Advisories 1) · Needs human 6 · N-A 7 (5 + 2 + 6 + 7 = 20)

No third-party request, no tracker and no non-essential cookie was found. One blocker (an absolute accuracy claim that the Terms contradict) and one advisory (keyboard focus on a read-only box).

## Items
| # | Item | Status | Evidence | Fix |
|---|------|--------|----------|-----|
| 1 | Privacy policy | Pass | Route `src/app/privacy-policy`; `/privacy-policy` HTTP 200, 1,591 words, no Lorem/TODO; linked from `src/components/layout/site-footer.tsx:77` and `src/components/layout/app-sidebar.tsx:315` | Owner or a lawyer should read the text (item list below) |
| 2 | Terms of use | Pass | Route `src/app/terms`; `/terms` HTTP 200, 1,633 words; linked from `site-footer.tsx:91` | As above |
| 3 | Cookie policy (separate) | Needs human | No separate page. A titled section exists: `src/app/privacy-policy/privacy-content.strings.ts:24` ("2. Sử dụng Cookie và Local Storage"). It says only Local Storage is used, but runtime shows one first-party cookie, `sidebar_state` (1 year, Lax, not HttpOnly) | Add one line naming `sidebar_state` (remembers whether the sidebar is open), or confirm a section is enough |
| 4 | Refund / return policy | N-A | Nothing is sold: no cart, price or payment in `src/` | - |
| 5 | Only necessary data collected | N-A | No personal-data form: `grep -rn "<form" src` finds only the search box in `src/app/not-found.tsx:128` and a pipeline-name field in `src/components/tools/pipeline-builder/pipeline-builder.tsx:262`; no email/phone fields | - |
| 6 | Consent checkbox on every form | N-A | Same grep: no form collects personal data | - |
| 7 | Purpose stated before collecting | N-A | Same | - |
| 8 | Way to request deletion | N-A | No personal data is held by the site. Browser-side data can be wiped with the sidebar button "Xóa dữ liệu đã lưu" and the History menu | - |
| 9 | Third-party tracking disclosed | N-A | No tracker is loaded: `grep` for gtag/GTM/fbq/hotjar/clarity/plausible/matomo/mixpanel/intercom/adsbygoogle in `src` and `public` finds no loader. GA and AdSense ids appear only in `next.config.ts` as CSP hosts that open only when `NEXT_PUBLIC_GA_MEASUREMENT_ID` or `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID` is set (you said they stay unset). Runtime: 0 third-party hosts on 7 pages. See "Other findings" for a text mismatch | - |
| 10 | Image licences | Needs human | No photos. Own assets only: `public/icon.svg`, `public/icons/icon-192.png`, `icon-512.png`, generated `src/app/opengraph-image.tsx`, `apple-icon.tsx`. Fonts Inter and JetBrains Mono through `next/font/google` (self-hosted at build, no request to Google at runtime) | Confirm you made the logo/icons yourself or hold the licence |
| 11 | No fake reviews or testimonials | Needs human | No testimonial or review block found (`grep -rniE "testimonial|review|danh gia|nhan xet"` in `src/app`, `components/home`, `components/layout`: only changelog wording) | Confirm none exist elsewhere (store pages, social posts) |
| 12 | No unsubstantiated superlatives | Fail | `src/app/about/about-content.strings.ts:36` "Đảm bảo tính chuẩn xác và an toàn kiểu dữ liệu tuyệt đối" is an absolute accuracy guarantee, while `src/app/terms/terms-content.strings.ts:27` disclaims "tính chính xác tuyệt đối". Also `src/app/changelog/changelog-data.ts:125` "SI/IEC chính xác tuyệt đối". `terms-content.strings.ts:22` "quyền sở hữu trí tuệ tuyệt đối" is a legal claim. Privacy promises (`about-content.strings.ts:22`, `privacy-content.strings.ts:12` "tuyệt đối không bao giờ được gửi lên máy chủ") are backed by `/verify-privacy` and by the runtime result (0 third-party requests) | Remove "tuyệt đối" from the three accuracy lines or add the proof; reword the Terms line to "thuộc về bạn". Keep the privacy promises (validity: Needs human) |
| 13 | Real business information | Needs human | Pages name the product "Verdbench" and a Telegram handle (`src/lib/contact.ts`). No operator name, address, tax code or licence number appears in the privacy page, the Terms or the About page | Decide whether to name the operator (person or company) in the privacy policy as the party handling data. Not a blocker for this site type |
| 14 | Alt text | Pass | Every `<img>` has `alt`: `image-base64.tsx:117` (`alt={label}`), `ocr-drop-zone.tsx:69` (`alt="OCR Preview"`), `preview-image.tsx:32` (`alt={alt}`); no `alt=""` anywhere in `src` | Optional: `OCR Preview` is English on the Vietnamese page |
| 15 | Contrast | Pass | Measured with computed styles in Edge on `/json-formatter` and `/privacy-policy`, light and dark: headings 19.6-19.8, body 5.28-6.01, muted text 5.17-5.76, links 5.28-13.45, buttons 5.17-5.76 (needed 4.5, headings 3). Lowest pair 5.17:1. Placeholder and disabled text were not sampled | - |
| 16 | Forms usable by keyboard | Fail | `src/components/tools/env-diff/env-example.tsx:80`: the read-only `.env.example` output box has `outline-none` and no focus style, so keyboard focus is invisible there. A scan found 19 more `outline-none` elements with no focus class within 4 lines; runtime focus on 4 of them (`data-format-converter`, `json-to-zod`, `regex-tester`, `jwt-decoder`) showed a focus ring drawn by the parent, so they are fine. Tab order on 4 tool pages: 25/25 stops showed a focus indicator | Add `focus-visible:ring-2 focus-visible:ring-emerald-500/30` to that box; check the other 15 listed by the scan (`css-to-tailwind.tsx:158`, `curl-to-code.tsx:338`, `docker-to-compose.tsx:465`, `env-json-converter.tsx:236`, `json-csv-converter.tsx:249`, `json-to-code.tsx:393`, `jwt-signature-card.tsx:149`, `jwt-token-input.tsx:143`, `regex-test-editor.tsx:108`, `svg-to-tsx.tsx:220`, `diff-editor.tsx:103,146`, `ui/command.tsx:100`) |
| 17 | Buttons name the action | Pass | No `<Button size="icon…">` without `aria-label` (regex over `src`); the pipeline, History, Share and QR buttons carry names. Sample only, not every button | Full pass: `qa-accessibility-auditor` |
| 18 | Banner blocks tracking until consent | N-A | No tracker exists. First load of `/`, `/json-formatter`, `/regex-tester`, `/about`, `/privacy-policy`, `/terms`, `/verify-privacy` made 0 requests to non-localhost hosts; no analytics or ads cookie or id (`_ga`, `_fbp`, `_gcl`...); no banner element. A banner is not needed while no non-essential tracker is loaded | If GA/AdSense is ever switched on, a consent banner becomes mandatory first |
| 19 | Law of the visitors' region | Needs human | Vietnam only. Items 5-9 and 18 are N-A or hold (nothing collected, no tracker). Data kept in the browser never reaches a server (verified: 0 third-party requests). Not proven by code: whether Law 91/2025 duties (naming who is responsible, notice) apply to a site that only holds data in the visitor's own browser | Ask a lawyer once; no blocker found by these checks |
| 20 | Re-check after each major update | Needs human | First report: no earlier `launch-check-*.md` | Re-run after each major update, and before turning on any analytics or ads |

## BLOCKERS (fix before public)
1. #12 Absolute accuracy and ownership claims - `about-content.strings.ts:36`, `changelog-data.ts:125` and `terms-content.strings.ts:22` use "tuyệt đối" without proof, and the first contradicts the Terms disclaimer at `terms-content.strings.ts:27` - fix: delete the word or show the proof. The wording change is small; the item counts as a blocker because the Terms and the About page disagree.

## ADVISORIES
1. #16 Keyboard focus - `env-example.tsx:80` read-only output has no visible focus; 15 other elements still to be checked (list in the item).

## Other findings (not counted in the 20)
- **Privacy text promises ads that do not run.** `src/app/privacy-policy/privacy-content.strings.ts:36-45` ("3. Chính sách Google AdSense & Quảng cáo bên thứ ba") says the site "có thể hiển thị quảng cáo" through Google AdSense with DoubleClick cookies and personalised ads. You said production runs without third parties and no loader exists. Either remove the section, or keep it only if ads will come, because a policy that describes tracking the site does not do is misleading in the other direction. (English copy at the matching key.)
- **One cookie is not disclosed.** `sidebar_state` (first party, 1 year) appears on `/about`, `/privacy-policy`, `/terms` and `/verify-privacy`; the policy says only Local Storage is used (item 3).
- **The policy was written before input history existed.** It now has the History sentence (`privacy-content.strings.ts`, s2Card3); check the wording reads right to you.

## Needs human
- #3 Cookie wording: confirm adding `sidebar_state` to the policy.
- #10 Image licences: confirm origin of `icon.svg` and the two PNG icons.
- #11 Testimonials: confirm there are none outside the site.
- #13 Operator identity: decide whether to name the person or company behind Verdbench on the privacy page.
- #19 Regional duty: one-time lawyer check of Law 91/2025 and Decree 356/2025 for a browser-only site.
- #20 Re-run this check after each major update.
- Legal adequacy of every policy page (privacy, terms): have the owner or a lawyer read them.

## Not checked
- Production config: only a local production build on port 3100 was tested; the real domain, its headers, CDN and any tag manager were not.
- Items measured by sampling: contrast (two pages, six element kinds, no placeholder text) and button names (regex over `src`), not every screen.
- English pages: the text scans cover both languages, but the runtime was run in Vietnamese only.
- The 15 `outline-none` elements listed under #16 were not focused at runtime.
- Optional error-report endpoint (`NEXT_PUBLIC_ERROR_REPORT_URL`): off by default, not tested while enabled.
- Pages written in a CMS: none exist.

## Re-run (item 20)
Previous report: none
- New: all 20 items
- Regressed (Pass to Fail): n/a
- Fixed: n/a
- Unchanged: n/a
- Commits between the reports: n/a
