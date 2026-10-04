import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Third-party hosts the in-browser AI tools fetch models/runtimes from (only when the user runs those tools):
//  - tesseract.js: worker + wasm core from jsDelivr, language data from projectnaptha
//  - transformers.js (embeddings): model files from Hugging Face
const TESSERACT_HOSTS = ["https://cdn.jsdelivr.net", "https://tessdata.projectnaptha.com"];
const HUGGING_FACE_HOSTS = ["https://huggingface.co", "https://*.huggingface.co", "https://*.hf.co"];

// Optional integrations. Each is off unless its env var is set, and only then are its hosts allowed by the CSP.
const reportOrigin = (() => {
  try {
    const url = process.env.NEXT_PUBLIC_ERROR_REPORT_URL;
    return url ? new URL(url).origin : null;
  } catch {
    return null;
  }
})();
const analyticsHosts = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID
  ? ["https://www.googletagmanager.com", "https://www.google-analytics.com", "https://*.google-analytics.com"]
  : [];
const adsenseHosts = process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID
  ? ["https://pagead2.googlesyndication.com", "https://googleads.g.doubleclick.net", "https://*.googlesyndication.com", "https://adservice.google.com"]
  : [];

const contentSecurityPolicy = [
  "default-src 'self'",
  // Next.js emits inline bootstrap scripts, so 'unsafe-inline' is required without a per-request nonce.
  // 'wasm-unsafe-eval' lets ONNX/Tesseract compile WebAssembly; dev tooling needs 'unsafe-eval'.
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://cdn.jsdelivr.net ${[...analyticsHosts, ...adsenseHosts].join(" ")}${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  // Open Graph previewer shows arbitrary remote images; the compressor/OCR use blob: and data: URLs.
  "img-src 'self' data: blob: https:",
  ...(adsenseHosts.length ? [`frame-src ${adsenseHosts.join(" ")}`] : []),
  "font-src 'self' data:",
  `connect-src 'self' ${[...TESSERACT_HOSTS, ...HUGGING_FACE_HOSTS, ...analyticsHosts, ...(reportOrigin ? [reportOrigin] : [])].join(" ")}${isDev ? " ws: wss:" : ""}`,
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // The service worker must always be revalidated so updates roll out, and may never be framed or sniffed.
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        ],
      },
    ];
  },
  turbopack: {
    // Browser-only: a few client libraries (tesseract.js, transformers.js) probe for Node's fs/path. The server must
    // keep the real modules — Next.js itself needs `path` when it renders metadata images (opengraph-image, apple-icon).
    resolveAlias: {
      fs: { browser: "./src/lib/empty-shim.ts" },
      path: { browser: "./src/lib/empty-shim.ts" },
    },
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
      };
    }
    return config;
  },
};

export default nextConfig;
