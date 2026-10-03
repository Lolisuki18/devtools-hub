// Client-side JWT Security Audit & Signature Verification Utilities

export type AuditSeverity = "critical" | "warning" | "info" | "pass";

export interface AuditFinding {
  id: string;
  category: "algorithm" | "expiration" | "claims" | "data_leak" | "signature";
  severity: AuditSeverity;
  /** Resolved by render layer */
  title: string;
  description: string;
  recommendation: string;
  /** Bilingual raw fields */
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
  recommendationVi: string;
  recommendationEn: string;
}

export interface DecodedJwt {
  raw: string;
  headerB64: string;
  payloadB64: string;
  signatureB64: string;
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  isValidStructure: boolean;
}

export interface ExpirationStatus {
  hasExp: boolean;
  hasNbf: boolean;
  hasIat: boolean;
  isExpired: boolean;
  isFutureValid: boolean;
  expiresInSeconds?: number;
  humanTimeRemainingVi?: string;
  humanTimeRemainingEn?: string;
  /** @deprecated use humanTimeRemainingVi / En resolved in component */
  humanTimeRemaining?: string;
  expDate?: Date;
  nbfDate?: Date;
  iatDate?: Date;
}

export interface JwtAuditReport {
  score: number;
  level: "secure" | "warning" | "critical";
  findings: AuditFinding[];
  expiration: ExpirationStatus;
  criticalCount: number;
  warningCount: number;
  passCount: number;
}

// ------------------------------------------------------------------
// Internal helper - build a bilingual finding
// ------------------------------------------------------------------
function mkFinding(
  id: string,
  category: AuditFinding["category"],
  severity: AuditSeverity,
  titleVi: string,
  titleEn: string,
  descVi: string,
  descEn: string,
  recVi: string,
  recEn: string,
): AuditFinding {
  return {
    id,
    category,
    severity,
    title: titleVi,
    description: descVi,
    recommendation: recVi,
    titleVi,
    titleEn,
    descriptionVi: descVi,
    descriptionEn: descEn,
    recommendationVi: recVi,
    recommendationEn: recEn,
  };
}

// ------------------------------------------------------------------
// Base64URL helpers
// ------------------------------------------------------------------
export function base64UrlDecode(str: string): string {
  try {
    let b64 = str.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  } catch {
    throw new Error("Cannot decode Base64URL string.");
  }
}

export function base64UrlEncode(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++)
    binary += String.fromCharCode(bytes[i]);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function base64UrlToUint8Array(b64url: string): Uint8Array {
  let b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4) b64 += "=";
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

// ------------------------------------------------------------------
// Parse JWT
// ------------------------------------------------------------------
export function parseJwt(jwtString: string): DecodedJwt {
  const trimmed = jwtString.trim();
  const parts = trimmed.split(".");
  if (parts.length < 2 || parts.length > 3) {
    throw new Error(
      "Invalid JWT: token must have 2 or 3 dot-separated parts (Header.Payload.Signature).",
    );
  }
  const headerB64 = parts[0];
  const payloadB64 = parts[1];
  const signatureB64 = parts[2] || "";
  let header: Record<string, unknown> = {};
  let payload: Record<string, unknown> = {};
  try {
    header = JSON.parse(base64UrlDecode(headerB64));
  } catch {
    throw new Error("JWT Header is not valid JSON after Base64URL decoding.");
  }
  try {
    payload = JSON.parse(base64UrlDecode(payloadB64));
  } catch {
    throw new Error("JWT Payload is not valid JSON after Base64URL decoding.");
  }
  return {
    raw: trimmed,
    headerB64,
    payloadB64,
    signatureB64,
    header,
    payload,
    isValidStructure: true,
  };
}

// ------------------------------------------------------------------
// Audit
// ------------------------------------------------------------------
export function auditJwt(decoded: DecodedJwt): JwtAuditReport {
  const findings: AuditFinding[] = [];
  const { header, payload, signatureB64 } = decoded;
  const nowUnix = Math.floor(Date.now() / 1000);

  // 1. ALGORITHM
  const alg = header.alg as string | undefined;
  if (!alg) {
    findings.push(
      mkFinding(
        "alg-missing",
        "algorithm",
        "critical",
        "Thiếu trường thuật toán ('alg')",
        "Missing Algorithm Field ('alg')",
        "Header không chỉ định thuật toán ký. Máy chủ có thể bị tấn công nhầm lẫn thuật toán (Algorithm Confusion).",
        "Header does not specify a signing algorithm. Server may be vulnerable to Algorithm Confusion attacks.",
        "Luôn chỉ định tường minh thuật toán ký an toàn: 'HS256', 'RS256' hoặc 'EdDSA'.",
        "Always explicitly specify a secure signing algorithm such as 'HS256', 'RS256', or 'EdDSA'.",
      ),
    );
  } else if (alg.toLowerCase() === "none") {
    findings.push(
      mkFinding(
        "alg-none",
        "algorithm",
        "critical",
        "Lỗ hổng nghiêm trọng: Thuật toán 'none' (Unsigned Token)",
        "Critical: Algorithm 'none' (Unsigned Token)",
        "Token không được ký - bất kỳ ai cũng có thể sửa đổi payload tùy ý.",
        "Token carries no cryptographic signature - anyone can tamper with the payload.",
        "Cấu hình backend từ chối `alg: none`. Dùng 'HS256', 'RS256' hoặc 'ES256'.",
        "Configure backend to explicitly reject `alg: none`. Use 'HS256', 'RS256', or 'ES256'.",
      ),
    );
  } else if (["hs256", "hs384", "hs512"].includes(alg.toLowerCase())) {
    findings.push(
      mkFinding(
        "alg-hmac",
        "algorithm",
        "pass",
        `Thuật toán đối xứng tiêu chuẩn: ${alg}`,
        `Standard Symmetric Algorithm: ${alg}`,
        `Sử dụng HMAC (${alg.toUpperCase()}). Secret Key phải tối thiểu 256-bit và lưu bí mật phía Server.`,
        `Uses HMAC (${alg.toUpperCase()}). Secret Key must be at least 256-bit and stored securely server-side.`,
        "Sử dụng khóa ngẫu nhiên tối thiểu 32 ký tự. Không đặt secret trong mã nguồn frontend.",
        "Use a random secret of at least 32 characters. Never embed the secret in frontend source code.",
      ),
    );
  } else if (
    ["rs256", "rs384", "rs512", "es256", "es384", "ps256", "eddsa"].includes(
      alg.toLowerCase(),
    )
  ) {
    findings.push(
      mkFinding(
        "alg-asym",
        "algorithm",
        "pass",
        `Thuật toán bất đối xứng cao cấp: ${alg}`,
        `Asymmetric Algorithm: ${alg}`,
        "Dùng cặp Public/Private Key. Rất an toàn cho Microservices và SSO / OAuth2.",
        "Uses Public/Private keypair. Ideal for Microservices and SSO / OAuth2 architectures.",
        "Xác thực chữ ký bằng Public Key. Bảo vệ Private Key trong Key Vault / KMS.",
        "Verify signatures with the Public Key. Store the Private Key in a Key Vault / KMS.",
      ),
    );
  } else {
    findings.push(
      mkFinding(
        "alg-unknown",
        "algorithm",
        "warning",
        `Thuật toán lạ: ${alg}`,
        `Non-standard Algorithm: ${alg}`,
        `'${alg}' không nằm trong nhóm thuật toán chuẩn RFC 7518.`,
        `'${alg}' is not among the standard algorithms defined in RFC 7518.`,
        "Kiểm tra thư viện JWT có hỗ trợ chính thức thuật toán này không.",
        "Verify your JWT library officially supports this algorithm.",
      ),
    );
  }

  // 2. SIGNATURE
  if (!signatureB64) {
    if (alg && alg.toLowerCase() !== "none") {
      findings.push(
        mkFinding(
          "sig-missing",
          "signature",
          "critical",
          "Thiếu phần chữ ký (Signature)",
          "Missing Signature",
          "Token khai báo thuật toán nhưng phần chữ ký bị bỏ trống. Token không có giá trị xác thực.",
          "Token declares an algorithm but the signature segment is empty - it has no authentication value.",
          "Đảm bảo token được ký hợp lệ trước khi gửi qua API.",
          "Ensure the token is properly signed before sending it through any API.",
        ),
      );
    }
  } else {
    findings.push(
      mkFinding(
        "sig-present",
        "signature",
        "pass",
        "Chữ ký số hiện diện",
        "Signature Present",
        `Token có phần chữ ký mã hóa Base64URL (${signatureB64.length} ký tự).`,
        `Token has a Base64URL-encoded signature (${signatureB64.length} characters).`,
        "Sử dụng khung kiểm thử bên dưới để xác thực chữ ký với Secret Key.",
        "Use the signature verification sandbox below to validate against a Secret Key.",
      ),
    );
  }

  // 3. EXPIRATION
  const exp = payload.exp;
  const nbf = payload.nbf;
  const iat = payload.iat;

  let hasExp = false,
    isExpired = false,
    expiresInSeconds = 0;
  let humanTimeRemainingVi = "",
    humanTimeRemainingEn = "";
  let expDate: Date | undefined;

  if (typeof exp === "number") {
    hasExp = true;
    expDate = new Date(exp * 1000);
    expiresInSeconds = exp - nowUnix;

    if (expiresInSeconds <= 0) {
      isExpired = true;
      const ago = Math.abs(expiresInSeconds);
      const m = Math.floor(ago / 60),
        h = Math.floor(m / 60),
        d = Math.floor(h / 24);
      humanTimeRemainingVi =
        d > 0
          ? `${d} ngày trước`
          : h > 0
            ? `${h} giờ trước`
            : `${m} phút trước`;
      humanTimeRemainingEn =
        d > 0
          ? `${d} day${d !== 1 ? "s" : ""} ago`
          : h > 0
            ? `${h} hour${h !== 1 ? "s" : ""} ago`
            : `${m} min${m !== 1 ? "s" : ""} ago`;
      findings.push(
        mkFinding(
          "exp-expired",
          "expiration",
          "warning",
          `Token đã hết hạn (${humanTimeRemainingVi})`,
          `Token Expired (${humanTimeRemainingEn})`,
          `Hết hạn: ${expDate.toLocaleString("vi-VN")}. Hầu hết API gateway sẽ trả HTTP 401.`,
          `Expired at: ${expDate.toLocaleString("en-US")}. Most API gateways will reject with HTTP 401.`,
          "Làm mới token hoặc cấp lại phiên đăng nhập.",
          "Refresh the token or issue a new login session.",
        ),
      );
    } else {
      const m = Math.floor(expiresInSeconds / 60),
        h = Math.floor(m / 60),
        d = Math.floor(h / 24);
      humanTimeRemainingVi =
        d > 0
          ? `Còn lại ${d} ngày`
          : h > 0
            ? `Còn lại ${h}g ${m % 60}p`
            : `Còn lại ${m} phút`;
      humanTimeRemainingEn =
        d > 0
          ? `${d} day${d !== 1 ? "s" : ""} remaining`
          : h > 0
            ? `${h}h ${m % 60}m remaining`
            : `${m} min${m !== 1 ? "s" : ""} remaining`;
      if (d > 30) {
        findings.push(
          mkFinding(
            "exp-too-long",
            "expiration",
            "warning",
            `Thời gian sống quá dài (${d} ngày)`,
            `Token Lifetime Too Long (${d} days)`,
            "Access Token có hạn quá dài làm tăng nguy cơ Replay Attack nếu bị đánh cắp.",
            "Excessively long lifetime increases risk of replay attacks if the token is stolen.",
            "Access Token nên có hạn 15–60 phút. Dùng Refresh Token luân phiên.",
            "Keep Access Token lifetime to 15–60 minutes. Use Refresh Token rotation.",
          ),
        );
      } else {
        findings.push(
          mkFinding(
            "exp-valid",
            "expiration",
            "pass",
            `Hạn sử dụng hợp lệ (${humanTimeRemainingVi})`,
            `Valid Expiration (${humanTimeRemainingEn})`,
            `Hết hạn vào: ${expDate.toLocaleString("vi-VN")}.`,
            `Expires at: ${expDate.toLocaleString("en-US")}.`,
            "Thời hạn nằm trong ngưỡng khuyến nghị.",
            "Token lifetime is within the recommended security threshold.",
          ),
        );
      }
    }
  } else {
    findings.push(
      mkFinding(
        "exp-missing",
        "expiration",
        "critical",
        "Thiếu trường hết hạn ('exp')",
        "Missing Expiration Field ('exp')",
        "Token không có `exp` sẽ tồn tại vĩnh viễn - nếu bị lộ, kẻ tấn công có thể truy cập không giới hạn.",
        "Token without `exp` lives forever - if leaked, an attacker gains permanent access.",
        "Luôn thiết lập `exp` trong Payload cho mọi Access Token.",
        "Always set the `exp` field in the Payload for every Access Token.",
      ),
    );
  }

  // NBF
  let hasNbf = false,
    isFutureValid = true;
  let nbfDate: Date | undefined;
  if (typeof nbf === "number") {
    hasNbf = true;
    nbfDate = new Date(nbf * 1000);
    if (nbf > nowUnix) {
      isFutureValid = false;
      findings.push(
        mkFinding(
          "nbf-future",
          "expiration",
          "warning",
          "Token chưa đến thời điểm hiệu lực ('nbf')",
          "Token Not Yet Valid ('nbf')",
          `'nbf' đặt ở tương lai (${nbfDate.toLocaleString("vi-VN")}). Token chưa được phép sử dụng.`,
          `'nbf' is set in the future (${nbfDate.toLocaleString("en-US")}). Token is not yet permitted.`,
          "Kiểm tra Clock Skew giữa máy chủ cấp phát và xác thực.",
          "Check clock skew between issuer and validation server. Allow a small tolerance (≤5 min).",
        ),
      );
    }
  }

  // IAT
  let hasIat = false;
  let iatDate: Date | undefined;
  if (typeof iat === "number") {
    hasIat = true;
    iatDate = new Date(iat * 1000);
    if (iat > nowUnix + 300) {
      findings.push(
        mkFinding(
          "iat-future",
          "expiration",
          "warning",
          "Thời điểm phát hành ('iat') ở tương lai",
          "Issued At ('iat') Is in the Future",
          `'iat' (${iatDate.toLocaleString("vi-VN")}) lớn hơn giờ hiện tại của trình duyệt.`,
          `'iat' (${iatDate.toLocaleString("en-US")}) is ahead of client's current clock.`,
          "Đồng bộ thời gian máy chủ qua NTP.",
          "Synchronize server time via NTP.",
        ),
      );
    }
  } else {
    findings.push(
      mkFinding(
        "iat-missing",
        "claims",
        "info",
        "Khuyên dùng thêm 'iat' (Issued At)",
        "Recommended: Add 'iat' Claim",
        "`iat` giúp vô hiệu hóa token phát hành trước khi đổi mật khẩu.",
        "`iat` enables invalidation of tokens issued before a password-change event.",
        "Thêm `iat: Math.floor(Date.now() / 1000)` khi ký token.",
        "Add `iat: Math.floor(Date.now() / 1000)` when signing tokens.",
      ),
    );
  }

  // 4. CLAIMS (iss, aud, sub)
  const hasIss =
    typeof payload.iss === "string" &&
    (payload.iss as string).trim().length > 0;
  const hasAud = typeof payload.aud === "string" || Array.isArray(payload.aud);
  const hasSub =
    typeof payload.sub === "string" || typeof payload.sub === "number";

  if (!hasIss) {
    findings.push(
      mkFinding(
        "iss-missing",
        "claims",
        "info",
        "Thiếu trường người phát hành ('iss')",
        "Missing Issuer ('iss')",
        "Không khai báo Issuer. Trong Microservices, `iss` giúp phân biệt nguồn gốc token.",
        "Issuer not declared. In Microservices, `iss` helps distinguish the token origin.",
        "Thêm `iss: 'https://auth.yourdomain.com'` vào Payload.",
        "Add `iss: 'https://auth.yourdomain.com'` to the Payload.",
      ),
    );
  } else {
    findings.push(
      mkFinding(
        "iss-present",
        "claims",
        "pass",
        `Người phát hành: ${payload.iss}`,
        `Issuer: ${payload.iss}`,
        "Có trường `iss` hợp lệ xác định nguồn gốc token.",
        "Valid `iss` field identifies the token origin.",
        "Đảm bảo API Gateway xác thực giá trị `iss` mong đợi.",
        "Ensure your API Gateway validates the expected `iss` value.",
      ),
    );
  }

  if (!hasAud) {
    findings.push(
      mkFinding(
        "aud-missing",
        "claims",
        "info",
        "Thiếu trường đối tượng thụ hưởng ('aud')",
        "Missing Audience ('aud')",
        "Không khai báo `aud`. Token có thể bị dùng nhầm sang service khác.",
        "`aud` not declared. Token may be misused by unintended services.",
        "Thêm `aud: 'your-api'` để giới hạn phạm vi dịch vụ được phép nhận token.",
        "Add `aud: 'your-api'` to restrict which services may accept this token.",
      ),
    );
  } else {
    const audVal = Array.isArray(payload.aud)
      ? (payload.aud as string[]).join(", ")
      : payload.aud;
    findings.push(
      mkFinding(
        "aud-present",
        "claims",
        "pass",
        `Đối tượng thụ hưởng: ${audVal}`,
        `Audience: ${audVal}`,
        "Có trường `aud` giới hạn phạm vi truy cập.",
        "Valid `aud` restricts which services may accept this token.",
        "Duy trì kiểm tra `aud` tại resource server.",
        "Always enforce `aud` validation at the resource server.",
      ),
    );
  }

  if (!hasSub) {
    findings.push(
      mkFinding(
        "sub-missing",
        "claims",
        "info",
        "Thiếu trường chủ thể ('sub')",
        "Missing Subject ('sub')",
        "`sub` thường chứa User ID hoặc Client ID duy nhất của chủ sở hữu token.",
        "`sub` typically holds the unique User ID or Client ID of the token owner.",
        "Thêm `sub: 'usr_12345'` theo chuẩn RFC 7519.",
        "Add `sub: 'usr_12345'` as per RFC 7519.",
      ),
    );
  }

  // 5. DATA LEAK
  const SENSITIVE_KEYWORDS = [
    "password",
    "pass",
    "matkhau",
    "secret",
    "private_key",
    "credit_card",
    "card_number",
    "cvv",
    "ssn",
    "cmnd",
    "cccd",
    "bank_account",
  ];
  const leakedKeys = Object.keys(payload).filter((k) =>
    SENSITIVE_KEYWORDS.some((kw) => k.toLowerCase().includes(kw)),
  );
  if (leakedKeys.length > 0) {
    findings.push(
      mkFinding(
        "sensitive-data-leak",
        "data_leak",
        "critical",
        `Rò rỉ dữ liệu nhạy cảm (${leakedKeys.join(", ")})`,
        `Sensitive Data Leak (${leakedKeys.join(", ")})`,
        `Payload chỉ mã hóa Base64URL - bất kỳ ai cũng đọc được. Phát hiện: '${leakedKeys.join("', '")}'.`,
        `Payload is only Base64URL-encoded - anyone can read it. Detected: '${leakedKeys.join("', '")}'.`,
        "TUYỆT ĐỐI không lưu mật khẩu hoặc bí mật trong JWT. Chỉ lưu User ID, Role.",
        "NEVER store passwords or secrets in JWT. Only store non-sensitive identifiers like User ID and Role.",
      ),
    );
  }

  // Score
  let score = 100;
  for (const f of findings) {
    if (f.severity === "critical") score -= 35;
    else if (f.severity === "warning") score -= 15;
    else if (f.severity === "info") score -= 5;
  }
  score = Math.max(0, Math.min(100, score));
  const level: "secure" | "warning" | "critical" =
    score >= 80 ? "secure" : score >= 50 ? "warning" : "critical";

  return {
    score,
    level,
    findings,
    expiration: {
      hasExp,
      hasNbf,
      hasIat,
      isExpired,
      isFutureValid,
      expiresInSeconds,
      humanTimeRemainingVi,
      humanTimeRemainingEn,
      humanTimeRemaining: humanTimeRemainingVi,
      expDate,
      nbfDate,
      iatDate,
    },
    criticalCount: findings.filter((f) => f.severity === "critical").length,
    warningCount: findings.filter((f) => f.severity === "warning").length,
    passCount: findings.filter((f) => f.severity === "pass").length,
  };
}

// ------------------------------------------------------------------
// HMAC-SHA256 Signature Verification (Web Crypto API)
// ------------------------------------------------------------------
export async function verifyHmacSha256(
  headerB64: string,
  payloadB64: string,
  signatureB64: string,
  secretKey: string,
  language: "vi" | "en" = "vi",
): Promise<{
  isValid: boolean;
  messageVi: string;
  messageEn: string;
  message: string;
}> {
  if (!secretKey) {
    const msgVi = "Vui lòng nhập Secret Key để xác thực chữ ký.";
    const msgEn = "Please enter the Secret Key to verify the signature.";
    return {
      isValid: false,
      messageVi: msgVi,
      messageEn: msgEn,
      message: language === "vi" ? msgVi : msgEn,
    };
  }
  if (!signatureB64) {
    const msgVi = "Token không có chữ ký để xác thực.";
    const msgEn = "Token has no signature to verify.";
    return {
      isValid: false,
      messageVi: msgVi,
      messageEn: msgEn,
      message: language === "vi" ? msgVi : msgEn,
    };
  }
  try {
    const enc = new TextEncoder();
    const cryptoKey = await window.crypto.subtle.importKey(
      "raw",
      enc.encode(secretKey) as unknown as BufferSource,
      { name: "HMAC", hash: { name: "SHA-256" } },
      false,
      ["verify"],
    );
    const isValid = await window.crypto.subtle.verify(
      "HMAC",
      cryptoKey,
      base64UrlToUint8Array(signatureB64) as unknown as BufferSource,
      enc.encode(`${headerB64}.${payloadB64}`) as unknown as BufferSource,
    );
    const msgVi = isValid
      ? "Chữ ký hợp lệ! Token toàn vẹn và khớp chính xác với Secret Key."
      : "Chữ ký không hợp lệ! Secret Key sai hoặc Header/Payload đã bị chỉnh sửa.";
    const msgEn = isValid
      ? "Signature valid! Token integrity confirmed and matches the Secret Key."
      : "Invalid signature! The Secret Key is wrong or the Header/Payload has been tampered with.";
    return {
      isValid,
      messageVi: msgVi,
      messageEn: msgEn,
      message: language === "vi" ? msgVi : msgEn,
    };
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : "Unknown error";
    const msgVi = `Lỗi Web Crypto: ${errMsg}`;
    const msgEn = `Web Crypto error: ${errMsg}`;
    return {
      isValid: false,
      messageVi: msgVi,
      messageEn: msgEn,
      message: language === "vi" ? msgVi : msgEn,
    };
  }
}

// ------------------------------------------------------------------
// HMAC-SHA256 Signature Generator
// ------------------------------------------------------------------
export async function signHmacSha256(
  headerObj: Record<string, unknown>,
  payloadObj: Record<string, unknown>,
  secretKey: string,
): Promise<string> {
  const enc = new TextEncoder();
  const headerB64 = base64UrlEncode(JSON.stringify(headerObj));
  const payloadB64 = base64UrlEncode(JSON.stringify(payloadObj));
  const signingInput = `${headerB64}.${payloadB64}`;
  const cryptoKey = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(secretKey) as unknown as BufferSource,
    { name: "HMAC", hash: { name: "SHA-256" } },
    false,
    ["sign"],
  );
  const signatureBuffer = await window.crypto.subtle.sign(
    "HMAC",
    cryptoKey,
    enc.encode(signingInput) as unknown as BufferSource,
  );
  const sigBytes = new Uint8Array(signatureBuffer);
  let binary = "";
  for (let i = 0; i < sigBytes.byteLength; i++)
    binary += String.fromCharCode(sigBytes[i]);
  const signatureB64 = btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return `${signingInput}.${signatureB64}`;
}

// ------------------------------------------------------------------
// Presets
// ------------------------------------------------------------------
export interface JwtPreset {
  id: string;
  nameVi: string;
  nameEn: string;
  descVi: string;
  descEn: string;
  token: string;
  secretHint?: string;
}

export const JWT_PRESETS: JwtPreset[] = [
  {
    id: "secure-hs256",
    nameVi: "Token chuẩn bảo mật (HS256)",
    nameEn: "Secure Standard Token (HS256)",
    descVi: "Đầy đủ iss, aud, sub, exp còn hạn, chữ ký hợp lệ.",
    descEn: "Full claims, future expiration, valid HMAC-SHA256 signature.",
    secretHint: "devforge-super-secret-key-2026",
    token:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." +
      "eyJzdWIiOiJ1c3JfOTA4MjEiLCJpc3MiOiJodHRwczovL2F1dGguZGV2Zm9yZ2Uudm4iLCJhdWQiOiJkZXZmb3JnZS1hcGkiLCJyb2xlIjoiZW5naW5lZXIiLCJlbWFpbCI6ImRldkBkZXZmb3JnZS52biIsImlhdCI6MTc5MDgwMDAwMCwiZXhwIjoxODkwODgwMDAwfQ." +
      "SvtW4TrzA7YKf1jYQL07832DqcYW0Ff5Vi4KZIgqUkc",
  },
  {
    id: "vuln-alg-none",
    nameVi: "Lỗ hổng nguy hiểm (alg: none)",
    nameEn: "Vulnerable Token (alg: none)",
    descVi: "alg: none - không có chữ ký, cho phép giả mạo danh tính.",
    descEn: "Unsigned token with alg: none - allows arbitrary claim tampering.",
    secretHint: "",
    token:
      "eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0." +
      "eyJzdWIiOiJhZG1pbiIsImlzcyI6Imh0dHBzOi8vYXV0aC5leGFtcGxlLmNvbSIsImFkbWluIjp0cnVlLCJpYXQiOjE3OTAwMDAwMDAsImV4cCI6MTg5MDAwMDAwMH0.",
  },
  {
    id: "vuln-expired",
    nameVi: "Token đã hết hạn",
    nameEn: "Expired Token",
    descVi: "Trường exp trong quá khứ. API Gateway sẽ trả HTTP 401.",
    descEn: "Token with exp in the past. API gateways reject with HTTP 401.",
    secretHint: "my-secret-key-123",
    token:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." +
      "eyJzdWIiOiJ1c3JfMTIzNDUiLCJpc3MiOiJkZXZmb3JnZS1pZHAiLCJhdWQiOiJkZXZmb3JnZS1hcGkiLCJpYXQiOjE2MDk0NTkyMDAsImV4cCI6MTYwOTQ2MjgwMH0." +
      "7Xk1V9N3yQ2A5B8c0D-eF4G7hI1jK3lM5nO7pQ9rS1t",
  },
  {
    id: "vuln-data-leak",
    nameVi: "Rò rỉ dữ liệu nhạy cảm",
    nameEn: "Sensitive Data in Payload",
    descVi: "Lưu plaintext password và số thẻ tín dụng trong Payload.",
    descEn: "Stores plaintext password and credit card number in the payload.",
    secretHint: "secret-key",
    token:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." +
      "eyJzdWIiOiJ1c3JfODg4IiwidXNlcm5hbWUiOiJhZG1pbiIsInBhc3N3b3JkIjoicEBzc3cwcmQxMjMiLCJjcmVkaXRfY2FyZCI6IjQxMTExMTExMTExMTExMTEiLCJleHAiOjE4OTAwMDAwMDB9." +
      "3Lq0w2e4r6t8y1u3i5o7p9a1s3d5f7g9h1j3k5l7z9x",
  },
];
