<div align="center">

<img src="public/icon.svg" alt="" width="72" height="72">

# Verdbench

**62 developer tools that run entirely in your browser.**

[Open the site](https://verdbench.ninhhub.id.vn) · [Contributing](CONTRIBUTING.md) · [Report a security problem](SECURITY.md)

[![CI](https://github.com/Lolisuki18/devtools-hub/actions/workflows/ci.yml/badge.svg)](https://github.com/Lolisuki18/devtools-hub/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-059669.svg)](LICENSE)

</div>

![The Verdbench home page: a searchable list of tools grouped by category](docs/screenshots/home.png)

Format JSON, decode a JWT, test a regex or read a PostgreSQL query plan without pasting your data into someone else's server.
The interface and the documentation are in English and Vietnamese.

*Verdbench là bộ 62 công cụ cho lập trình viên, chạy hoàn toàn trong trình duyệt, có giao diện và tài liệu tiếng Việt.*

## Why use it

- **Your input stays in the browser.** There is no backend, no account, no ads and no analytics. The
  [Verify privacy](https://verdbench.ninhhub.id.vn/verify-privacy) page lets you check this yourself.
- **Works offline** once the site has finished caching on your first visit, and can be installed as an app.
- **Quick to reach.** Press `Ctrl+K` (`⌘K` on macOS) to find a tool, or paste a cURL command or a JWT there to open it in the right one.
- **Easy to pick up again.** Most tools have share links, a local history of recent inputs, and built-in documentation.

Image OCR and Text Embeddings download their language or model data from a public CDN the first time you use them. Your image and
text are still processed on your device.

## Screenshots

| | |
| --- | --- |
| ![JSON to Code turning an order into TypeScript interfaces, dark theme](docs/screenshots/json-to-code.png) | ![Regex Tester highlighting three email addresses and listing their capture groups](docs/screenshots/regex-tester.png) |
| **JSON to Code**: TypeScript, C#, Java and Dart | **Regex Tester**: live matches, groups and explanation |
| ![PostgreSQL EXPLAIN Visualizer showing the plan tree and tuning tips](docs/screenshots/sql-explain.png) | ![Command palette listing the JWT tools, dark theme](docs/screenshots/command-palette.png) |
| **PostgreSQL EXPLAIN**: plan tree, bottlenecks and tips | **Command palette**: every tool a few keys away |

## Tools

| Category | Count | Includes |
| --- | ---: | --- |
| Data | 26 | JSON formatter, diff, JSONPath and schema validator; JSON to code or Zod; cURL to code; YAML, TOML and CSV; cron; SQL formatter and EXPLAIN; EF Core to SQL; UUID; CIDR |
| Security | 10 | JWT audit and diff, CSP builder, password, HMAC, TOTP and key generators, certificate decoder, post-quantum playground |
| Text | 9 | Regex tester, text diff, Markdown editor, case converter, slugs, URL parser, Open Graph preview |
| Encoding | 7 | Base64 and URL, JWT decoder, QR codes, number bases, HTML entities |
| Design | 7 | CSS to Tailwind, SVG to React, color converter, contrast checker, image compressor, shadcn/ui themes |
| AI | 3 | Token counter with API cost estimate, text embeddings, image OCR |

## Run it locally

You need Node.js 22.

```bash
git clone https://github.com/Lolisuki18/devtools-hub.git
cd devtools-hub
npm ci
npm run dev
```

Then open <http://localhost:3000>. No environment variables are required; the optional ones are described in [.env.example](.env.example).

For a production build, run `npm run build` and then `npm start`. Set `NEXT_PUBLIC_SITE_URL` to your own address before building.

## Built with

Next.js (App Router), React 19, TypeScript, Tailwind CSS v4 and shadcn/ui on Base UI. Tested with Vitest and Playwright, including
automated accessibility checks.

## Contributing

Bug reports, fixes, translations and new tools are welcome, in English or Vietnamese. Start with [CONTRIBUTING.md](CONTRIBUTING.md): it
covers setup, the commands, the code conventions and the generator that scaffolds a new tool. Please report security problems
privately, as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE). The Verdbench name and logo are not covered by the license; third-party libraries keep their own.
