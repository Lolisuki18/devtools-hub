export interface OgMetadata {
  title: string;
  description: string;
  imageUrl: string;
  baseUrl: string;
}

export const DEFAULT_OG_METADATA: OgMetadata = {
  title: "DevForge - Bộ công cụ lập trình 100% Client-Side",
  description:
    "Bộ sưu tập công cụ dành cho lập trình viên: định dạng JSON, chuyển đổi CSS sang Tailwind, mô phỏng Cron, và nhiều hơn nữa - xử lý hoàn toàn trên trình duyệt.",
  imageUrl: "https://devforge.dev/og-image.png",
  baseUrl: "https://devforge.dev",
};

export const CHAR_LIMITS = {
  title: 60,
  description: 160,
};

export type CounterStatus = "good" | "warning" | "danger";

export function getCounterStatus(length: number, max: number): CounterStatus {
  if (length === 0) return "good";
  if (length > max) return "danger";
  if (length > max * 0.9) return "warning";
  return "good";
}

function getDomain(baseUrl: string): string {
  try {
    const url = new URL(baseUrl);
    return url.hostname.replace(/^www\./, "");
  } catch {
    return (
      baseUrl.replace(/^https?:\/\//, "").replace(/\/.*$/, "") || "example.com"
    );
  }
}

export function getDisplayDomain(baseUrl: string): string {
  return getDomain(baseUrl) || "example.com";
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function generateMetaTagsHtml(data: OgMetadata): string {
  const title = escapeHtmlAttr(data.title);
  const description = escapeHtmlAttr(data.description);
  const image = escapeHtmlAttr(data.imageUrl);
  const url = escapeHtmlAttr(data.baseUrl);

  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${url}" />`,
    "",
    `<!-- Open Graph / Facebook, LinkedIn -->`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${image}" />`,
    "",
    `<!-- Twitter -->`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:url" content="${url}" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${image}" />`,
  ].join("\n");
}

function jsStringLiteral(value: string): string {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

export function generateNextMetadataCode(data: OgMetadata): string {
  const { title, description, imageUrl, baseUrl } = data;

  return `import type { Metadata } from "next";

export const metadata: Metadata = {
  title: ${jsStringLiteral(title)},
  description: ${jsStringLiteral(description)},
  metadataBase: new URL(${jsStringLiteral(baseUrl)}),
  openGraph: {
    title: ${jsStringLiteral(title)},
    description: ${jsStringLiteral(description)},
    url: ${jsStringLiteral(baseUrl)},
    siteName: ${jsStringLiteral(getDisplayDomain(baseUrl))},
    images: [
      {
        url: ${jsStringLiteral(imageUrl)},
        width: 1200,
        height: 630,
        alt: ${jsStringLiteral(title)},
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: ${jsStringLiteral(title)},
    description: ${jsStringLiteral(description)},
    images: [${jsStringLiteral(imageUrl)}],
  },
};
`;
}
