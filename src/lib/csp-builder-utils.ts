export type CspDirectiveKey =
  | "default-src"
  | "script-src"
  | "style-src"
  | "img-src"
  | "connect-src"
  | "font-src"
  | "frame-src"
  | "media-src"
  | "object-src"
  | "base-uri"
  | "form-action"
  | "frame-ancestors";

export interface DirectiveSetting {
  self: boolean;
  none: boolean;
  unsafeInline: boolean;
  unsafeEval: boolean;
  strictDynamic: boolean;
  httpsScheme: boolean;
  dataScheme: boolean;
  blobScheme: boolean;
  wildcard: boolean;
  customDomains: string[];
}

export interface CspState {
  reportOnly: boolean;
  upgradeInsecureRequests: boolean;
  blockAllMixedContent: boolean;
  directives: Record<CspDirectiveKey, DirectiveSetting>;
}

export interface DirectiveMetadata {
  key: CspDirectiveKey;
  name: string;
  descriptionVi: string;
  descriptionEn: string;
  category: "core" | "resource" | "navigation";
  allowedKeywords: Array<"self" | "none" | "unsafeInline" | "unsafeEval" | "strictDynamic" | "httpsScheme" | "dataScheme" | "blobScheme" | "wildcard">;
  defaultRecommendation?: string;
}

export const DIRECTIVES_METADATA: DirectiveMetadata[] = [
  {
    key: "default-src",
    name: "default-src (Dự phòng cơ bản)",
    descriptionVi: "Quy tắc dự phòng mặc định cho hầu hết các loại tài nguyên khi chưa được chỉ định riêng.",
    descriptionEn: "Default fallback for fetch directives when not explicitly specified.",
    category: "core",
    allowedKeywords: ["self", "none", "httpsScheme", "dataScheme", "wildcard"],
    defaultRecommendation: "'self'",
  },
  {
    key: "script-src",
    name: "script-src (JavaScript)",
    descriptionVi: "Kiểm soát các nguồn được phép tải và thực thi mã JavaScript.",
    descriptionEn: "Defines valid sources of JavaScript executables.",
    category: "core",
    allowedKeywords: ["self", "none", "unsafeInline", "unsafeEval", "strictDynamic", "httpsScheme", "blobScheme"],
    defaultRecommendation: "'self'",
  },
  {
    key: "style-src",
    name: "style-src (CSS Stylesheets)",
    descriptionVi: "Quy định nguồn CSS stylesheet và các thẻ style được phép áp dụng.",
    descriptionEn: "Defines valid sources of stylesheets and inline styles.",
    category: "core",
    allowedKeywords: ["self", "none", "unsafeInline", "httpsScheme", "dataScheme"],
    defaultRecommendation: "'self' 'unsafe-inline'",
  },
  {
    key: "img-src",
    name: "img-src (Hình ảnh & Icons)",
    descriptionVi: "Quy định nguồn tải hình ảnh, favicon và dữ liệu base64.",
    descriptionEn: "Defines valid sources of images and favicons.",
    category: "resource",
    allowedKeywords: ["self", "none", "httpsScheme", "dataScheme", "blobScheme", "wildcard"],
    defaultRecommendation: "'self' data: https:",
  },
  {
    key: "connect-src",
    name: "connect-src (API, Fetch & WebSocket)",
    descriptionVi: "Giới hạn các endpoint URL mà fetch(), XMLHttpRequest, WebSocket có thể kết nối.",
    descriptionEn: "Restricts URLs which can be loaded using script interfaces (fetch, XHR, WebSocket).",
    category: "resource",
    allowedKeywords: ["self", "none", "httpsScheme", "blobScheme", "wildcard"],
    defaultRecommendation: "'self'",
  },
  {
    key: "font-src",
    name: "font-src (Phông chữ)",
    descriptionVi: "Quy định nguồn tải các file web font (@font-face).",
    descriptionEn: "Specifies valid sources for fonts loaded using @font-face.",
    category: "resource",
    allowedKeywords: ["self", "none", "httpsScheme", "dataScheme"],
    defaultRecommendation: "'self' https: data:",
  },
  {
    key: "frame-src",
    name: "frame-src (Khung nhúng iframe)",
    descriptionVi: "Quy định các trang web và dịch vụ bên thứ ba được phép nhúng qua <iframe>.",
    descriptionEn: "Defines valid sources for web workers and nested browsing contexts like <iframe>.",
    category: "resource",
    allowedKeywords: ["self", "none", "httpsScheme"],
    defaultRecommendation: "'self'",
  },
  {
    key: "frame-ancestors",
    name: "frame-ancestors (Chống Clickjacking)",
    descriptionVi: "Quy định những trang web nào ĐƯỢC PHÉP nhúng website của bạn vào iframe (thay thế X-Frame-Options).",
    descriptionEn: "Specifies valid parents that may embed a page in an iframe (prevents clickjacking).",
    category: "navigation",
    allowedKeywords: ["self", "none", "httpsScheme"],
    defaultRecommendation: "'none'",
  },
  {
    key: "form-action",
    name: "form-action (Gửi form)",
    descriptionVi: "Giới hạn các địa chỉ URL đích khi người dùng submit form HTML.",
    descriptionEn: "Restricts the URLs which can be used as the target of form submissions.",
    category: "navigation",
    allowedKeywords: ["self", "none", "httpsScheme"],
    defaultRecommendation: "'self'",
  },
  {
    key: "base-uri",
    name: "base-uri (Thẻ <base>)",
    descriptionVi: "Hạn chế các URL có thể xuất hiện trong thẻ <base> của tài liệu.",
    descriptionEn: "Restricts the URLs which can be used in a document's <base> element.",
    category: "navigation",
    allowedKeywords: ["self", "none"],
    defaultRecommendation: "'self'",
  },
  {
    key: "object-src",
    name: "object-src (Plugins / Flash)",
    descriptionVi: "Kiểm soát các plugin như Flash, Java applets (khuyến nghị luôn là 'none').",
    descriptionEn: "Specifies valid sources for the <object> and <embed> elements.",
    category: "core",
    allowedKeywords: ["self", "none"],
    defaultRecommendation: "'none'",
  },
  {
    key: "media-src",
    name: "media-src (Audio / Video)",
    descriptionVi: "Quy định nguồn phát các tệp âm thanh và video (<audio>, <video>).",
    descriptionEn: "Specifies valid sources for loading media using the <audio> and <video> elements.",
    category: "resource",
    allowedKeywords: ["self", "none", "httpsScheme", "dataScheme", "blobScheme"],
    defaultRecommendation: "'self'",
  },
];

export function createEmptyDirectiveSetting(): DirectiveSetting {
  return {
    self: false,
    none: false,
    unsafeInline: false,
    unsafeEval: false,
    strictDynamic: false,
    httpsScheme: false,
    dataScheme: false,
    blobScheme: false,
    wildcard: false,
    customDomains: [],
  };
}

export function createInitialCspState(): CspState {
  const directives: Record<string, DirectiveSetting> = {};
  for (const meta of DIRECTIVES_METADATA) {
    directives[meta.key] = createEmptyDirectiveSetting();
  }

  // Sensible default baseline
  directives["default-src"].self = true;
  directives["script-src"].self = true;
  directives["style-src"].self = true;
  directives["style-src"].unsafeInline = true;
  directives["img-src"].self = true;
  directives["img-src"].dataScheme = true;
  directives["img-src"].httpsScheme = true;
  directives["font-src"].self = true;
  directives["font-src"].dataScheme = true;
  directives["connect-src"].self = true;
  directives["object-src"].none = true;
  directives["base-uri"].self = true;
  directives["frame-ancestors"].none = true;

  return {
    reportOnly: false,
    upgradeInsecureRequests: true,
    blockAllMixedContent: false,
    directives: directives as Record<CspDirectiveKey, DirectiveSetting>,
  };
}

export interface CspPreset {
  id: string;
  nameVi: string;
  nameEn: string;
  descriptionVi: string;
  descriptionEn: string;
  buildState: () => CspState;
}

export const CSP_PRESETS: CspPreset[] = [
  {
    id: "adsense-analytics",
    nameVi: "Google AdSense & Analytics",
    nameEn: "Google AdSense & Analytics",
    descriptionVi: "Cấu hình sẵn các domain của Google AdSense, GTM và Google Analytics giúp trang web hiển thị quảng cáo và theo dõi truy cập mượt mà.",
    descriptionEn: "Pre-configured with Google AdSense, GTM, and Analytics domains for seamless ad display.",
    buildState: () => {
      const state = createInitialCspState();
      state.directives["script-src"].unsafeInline = true;
      state.directives["script-src"].customDomains = [
        "https://pagead2.googlesyndication.com",
        "https://www.googletagmanager.com",
        "https://www.google-analytics.com",
        "https://ep2.adtrafficquality.google",
      ];
      state.directives["connect-src"].customDomains = [
        "https://www.google-analytics.com",
        "https://stats.g.doubleclick.net",
        "https://pagead2.googlesyndication.com",
      ];
      state.directives["img-src"].customDomains = [
        "https://pagead2.googlesyndication.com",
        "https://www.google-analytics.com",
        "https://*.google.com",
        "https://*.doubleclick.net",
      ];
      state.directives["frame-src"].customDomains = [
        "https://googleads.g.doubleclick.net",
        "https://pagead2.googlesyndication.com",
      ];
      return state;
    },
  },
  {
    id: "nextjs-recommended",
    nameVi: "Next.js App Router (Khuyến nghị)",
    nameEn: "Next.js App Router (Recommended)",
    descriptionVi: "Cân bằng tối ưu giữa bảo mật và khả năng tương thích với SSR, hydration, Tailwind CSS và Google Fonts trong Next.js.",
    descriptionEn: "Optimized balance for Next.js App Router with SSR, hydration, Tailwind, and Google Fonts.",
    buildState: () => {
      const state = createInitialCspState();
      state.directives["script-src"].unsafeInline = true;
      state.directives["script-src"].unsafeEval = false;
      state.directives["style-src"].unsafeInline = true;
      state.directives["style-src"].customDomains = ["https://fonts.googleapis.com"];
      state.directives["font-src"].customDomains = ["https://fonts.gstatic.com"];
      state.directives["connect-src"].self = true;
      return state;
    },
  },
  {
    id: "strict-zero-trust",
    nameVi: "Bảo mật nghiêm ngặt (Strict Zero-Trust)",
    nameEn: "Strict Zero-Trust Baseline",
    descriptionVi: "Chính sách bảo mật tối đa: cấm hoàn toàn inline script, eval và nhúng iframe, phù hợp với các ứng dụng tài chính và dashboard bảo mật.",
    descriptionEn: "Maximum security: blocks inline scripts, eval, and framing. Ideal for fintech and admin portals.",
    buildState: () => {
      const state = createInitialCspState();
      state.directives["script-src"].self = true;
      state.directives["script-src"].unsafeInline = false;
      state.directives["script-src"].unsafeEval = false;
      state.directives["style-src"].self = true;
      state.directives["style-src"].unsafeInline = false;
      state.directives["object-src"].none = true;
      state.directives["frame-ancestors"].none = true;
      state.directives["base-uri"].none = true;
      state.upgradeInsecureRequests = true;
      return state;
    },
  },
  {
    id: "permissive-dev",
    nameVi: "Môi trường Phát triển (Local Dev)",
    nameEn: "Development / Permissive",
    descriptionVi: "Cho phép localhost, Webpack/Turbopack HMR, WebSocket và eval phục vụ việc debug trong môi trường dev cục bộ.",
    descriptionEn: "Permits localhost, HMR WebSockets, and eval for smooth local development debugging.",
    buildState: () => {
      const state = createInitialCspState();
      state.directives["script-src"].self = true;
      state.directives["script-src"].unsafeInline = true;
      state.directives["script-src"].unsafeEval = true;
      state.directives["connect-src"].customDomains = [
        "http://localhost:*",
        "ws://localhost:*",
        "http://127.0.0.1:*",
      ];
      state.directives["frame-ancestors"].self = true;
      state.upgradeInsecureRequests = false;
      return state;
    },
  },
];

export function buildDirectiveString(key: CspDirectiveKey, setting: DirectiveSetting): string {
  if (setting.none) {
    return `${key} 'none'`;
  }

  const values: string[] = [];

  if (setting.self) values.push("'self'");
  if (setting.unsafeInline) values.push("'unsafe-inline'");
  if (setting.unsafeEval) values.push("'unsafe-eval'");
  if (setting.strictDynamic) values.push("'strict-dynamic'");
  if (setting.httpsScheme) values.push("https:");
  if (setting.dataScheme) values.push("data:");
  if (setting.blobScheme) values.push("blob:");
  if (setting.wildcard) values.push("*");

  for (const domain of setting.customDomains) {
    const trimmed = domain.trim();
    if (trimmed && !values.includes(trimmed)) {
      values.push(trimmed);
    }
  }

  if (values.length === 0) return "";
  return `${key} ${values.join(" ")}`;
}

export function buildCspHeaderValue(state: CspState): string {
  const parts: string[] = [];

  if (state.upgradeInsecureRequests) {
    parts.push("upgrade-insecure-requests");
  }

  if (state.blockAllMixedContent) {
    parts.push("block-all-mixed-content");
  }

  for (const meta of DIRECTIVES_METADATA) {
    const setting = state.directives[meta.key];
    if (!setting) continue;
    const directiveStr = buildDirectiveString(meta.key, setting);
    if (directiveStr) {
      parts.push(directiveStr);
    }
  }

  return parts.join("; ");
}

export function getHeaderName(state: CspState): string {
  return state.reportOnly
    ? "Content-Security-Policy-Report-Only"
    : "Content-Security-Policy";
}

export function generateRawHeader(state: CspState): string {
  const name = getHeaderName(state);
  const value = buildCspHeaderValue(state);
  return `${name}: ${value}`;
}

export function generateNextJsConfig(state: CspState): string {
  const headerName = getHeaderName(state);
  const value = buildCspHeaderValue(state);

  return `// next.config.js or next.config.mjs
/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: '${headerName}',
            value: ${JSON.stringify(value)},
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
`;
}

export function generateNextJsMiddleware(state: CspState): string {
  const headerName = getHeaderName(state);
  const value = buildCspHeaderValue(state);

  return `// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const response = NextResponse.next();

  response.headers.set(
    '${headerName}',
    ${JSON.stringify(value)}
  );

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for static files, _next, favicon.ico
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
`;
}

export function generateHtmlMeta(state: CspState): string {
  const headerName = getHeaderName(state);
  const value = buildCspHeaderValue(state);

  return `<meta http-equiv="${headerName}" content="${value}">`;
}

export function generateNginxConfig(state: CspState): string {
  const headerName = getHeaderName(state);
  const value = buildCspHeaderValue(state);

  return `# nginx.conf (inside server or location block)
add_header ${headerName} "${value}" always;
`;
}

export interface SecurityAuditResult {
  score: "A+" | "A" | "B" | "C" | "F";
  colorClass: string;
  passes: string[];
  warnings: string[];
  recommendations: string[];
}

export function evaluateCspSecurity(state: CspState, lang: "vi" | "en" = "en"): SecurityAuditResult {
  const isVi = lang === "vi";
  const warnings: string[] = [];
  const passes: string[] = [];
  const recommendations: string[] = [];

  const defaultSrc = state.directives["default-src"];
  const scriptSrc = state.directives["script-src"];
  const objectSrc = state.directives["object-src"];
  const frameAncestors = state.directives["frame-ancestors"];
  const baseUri = state.directives["base-uri"];

  // 1. default-src check
  const hasDefaultSrc = buildDirectiveString("default-src", defaultSrc).length > 0;
  if (!hasDefaultSrc) {
    warnings.push(
      isVi
        ? "Thiếu chỉ thị 'default-src': Các loại tài nguyên chưa được định nghĩa riêng sẽ không có chính sách bảo vệ dự phòng."
        : "Missing 'default-src' directive: Undefined resource types will have no fallback protection policy."
    );
  } else {
    passes.push(
      isVi
        ? "Đã khai báo 'default-src' dự phòng hợp lệ."
        : "Valid fallback 'default-src' directive declared."
    );
  }

  // 2. object-src check
  if (!objectSrc.none) {
    warnings.push(
      isVi
        ? "Chỉ thị 'object-src' chưa được đặt là 'none': Tiềm ẩn nguy cơ khai thác mã độc thông qua Flash hoặc Java plugins."
        : "'object-src' directive is not set to 'none': Risk of malicious exploitation via legacy Flash or Java plugins."
    );
  } else {
    passes.push(
      isVi
        ? "'object-src' đã được khóa chặt ('none')."
        : "'object-src' is locked down ('none')."
    );
  }

  // 3. unsafe-eval in script-src
  if (scriptSrc.unsafeEval) {
    warnings.push(
      isVi
        ? "'unsafe-eval' đang bật trong 'script-src': Cho phép sử dụng eval(), làm tăng nguy cơ tấn công XSS từ chuỗi độc hại."
        : "'unsafe-eval' enabled in 'script-src': Allows eval(), significantly increasing XSS exploitation risk."
    );
  } else {
    passes.push(
      isVi
        ? "Đã chặn eval() ('unsafe-eval' bị tắt)."
        : "eval() is blocked ('unsafe-eval' disabled)."
    );
  }

  // 4. unsafe-inline in script-src
  if (scriptSrc.unsafeInline && !scriptSrc.strictDynamic) {
    recommendations.push(
      isVi
        ? "'unsafe-inline' đang bật cho script: Trình duyệt sẽ cho phép thực thi inline <script>. Hãy cân nhắc dùng Nonce hoặc Hash nếu có thể."
        : "'unsafe-inline' enabled for scripts: Browsers will execute inline <script>. Consider using Nonce or Hash if possible."
    );
  }

  // 5. wildcard check
  let hasWildcard = false;
  for (const meta of DIRECTIVES_METADATA) {
    const s = state.directives[meta.key];
    if (s && s.wildcard) {
      hasWildcard = true;
      warnings.push(
        isVi
          ? `Ký tự đại diện '*' trong '${meta.key}' cho phép nạp tài nguyên từ mọi nguồn trên internet.`
          : `Wildcard '*' in '${meta.key}' permits loading resources from any origin on the internet.`
      );
    }
  }

  // 6. frame-ancestors
  const hasFrameAncestors = buildDirectiveString("frame-ancestors", frameAncestors).length > 0;
  if (!hasFrameAncestors) {
    recommendations.push(
      isVi
        ? "Chưa cấu hình 'frame-ancestors': Trang web có thể bị nhúng lén vào iframe của kẻ tấn công (Clickjacking)."
        : "'frame-ancestors' not configured: Site could be embedded in malicious attacker iframes (Clickjacking risk)."
    );
  } else {
    passes.push(
      isVi
        ? "Đã cấu hình 'frame-ancestors' chống tấn công Clickjacking."
        : "'frame-ancestors' configured to prevent Clickjacking attacks."
    );
  }

  // 7. base-uri
  const hasBaseUri = buildDirectiveString("base-uri", baseUri).length > 0;
  if (hasBaseUri) {
    passes.push(
      isVi
        ? "Đã giới hạn thẻ <base> qua 'base-uri'."
        : "<base> tag restricted via 'base-uri'."
    );
  } else {
    recommendations.push(
      isVi
        ? "Nên cấu hình 'base-uri' thành 'self' để ngăn kẻ tấn công thay đổi đường dẫn tài nguyên tương đối."
        : "Consider setting 'base-uri' to 'self' to prevent attackers from altering relative resource base URLs."
    );
  }

  // Calculate score
  let score: SecurityAuditResult["score"] = "A+";
  let colorClass = "text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10";

  if (warnings.length > 2 || hasWildcard) {
    score = "F";
    colorClass = "text-rose-600 dark:text-rose-400 border-rose-500/30 bg-rose-500/10";
  } else if (warnings.length > 0) {
    score = "C";
    colorClass = "text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/10";
  } else if (recommendations.length > 1) {
    score = "B";
    colorClass = "text-sky-600 dark:text-sky-400 border-sky-500/30 bg-sky-500/10";
  } else if (recommendations.length > 0) {
    score = "A";
    colorClass = "text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10";
  }

  return {
    score,
    colorClass,
    passes,
    warnings,
    recommendations,
  };
}
