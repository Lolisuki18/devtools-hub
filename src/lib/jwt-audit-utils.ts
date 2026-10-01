// Client-side JWT Security Audit & Signature Verification Utilities

export type AuditSeverity = "critical" | "warning" | "info" | "pass";

export interface AuditFinding {
  id: string;
  category: "algorithm" | "expiration" | "claims" | "data_leak" | "signature";
  severity: AuditSeverity;
  title: string;
  description: string;
  recommendation: string;
}

export interface DecodedJwt {
  raw: string;
  headerB64: string;
  payloadB64: string;
  signatureB64: string;
  header: Record<string, any>;
  payload: Record<string, any>;
  isValidStructure: boolean;
}

export interface ExpirationStatus {
  hasExp: boolean;
  hasNbf: boolean;
  hasIat: boolean;
  isExpired: boolean;
  isFutureValid: boolean;
  expiresInSeconds?: number;
  humanTimeRemaining?: string;
  expDate?: Date;
  nbfDate?: Date;
  iatDate?: Date;
}

export interface JwtAuditReport {
  score: number; // 0 - 100
  level: "secure" | "warning" | "critical";
  findings: AuditFinding[];
  expiration: ExpirationStatus;
  criticalCount: number;
  warningCount: number;
  passCount: number;
}

// Base64URL decoder with proper UTF-8 handling
export function base64UrlDecode(str: string): string {
  try {
    let b64 = str.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) {
      b64 += "=";
    }
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch (err) {
    throw new Error("Không thể giải mã chuỗi Base64URL hợp lệ.");
  }
}

// Base64URL encoder with UTF-8
export function base64UrlEncode(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

// Convert Base64URL to Uint8Array for Web Crypto API
export function base64UrlToUint8Array(b64url: string): Uint8Array {
  let b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4) {
    b64 += "=";
  }
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

// Parse Raw JWT into parts
export function parseJwt(jwtString: string): DecodedJwt {
  const trimmed = jwtString.trim();
  const parts = trimmed.split(".");

  if (parts.length < 2 || parts.length > 3) {
    throw new Error("Cấu trúc JWT không hợp lệ: Token phải gồm 2 hoặc 3 phần phân tách bởi dấu chấm (Header.Payload.Signature).");
  }

  const headerB64 = parts[0];
  const payloadB64 = parts[1];
  const signatureB64 = parts[2] || "";

  let header: Record<string, any> = {};
  let payload: Record<string, any> = {};

  try {
    header = JSON.parse(base64UrlDecode(headerB64));
  } catch {
    throw new Error("Phần Header của JWT không phải là JSON hợp lệ sau khi giải mã Base64URL.");
  }

  try {
    payload = JSON.parse(base64UrlDecode(payloadB64));
  } catch {
    throw new Error("Phần Payload của JWT không phải là JSON hợp lệ sau khi giải mã Base64URL.");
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

// Audit JWT for security vulnerabilities & best practices
export function auditJwt(decoded: DecodedJwt): JwtAuditReport {
  const findings: AuditFinding[] = [];
  const { header, payload, signatureB64 } = decoded;
  const nowUnix = Math.floor(Date.now() / 1000);

  // 1. ALGORITHM AUDIT
  const alg = header.alg;
  if (!alg) {
    findings.push({
      id: "alg-missing",
      category: "algorithm",
      severity: "critical",
      title: "Thiếu trường thuật toán ('alg')",
      description: "Header không chỉ định thuật toán ký. Máy chủ có thể bị tấn công nhầm lẫn thuật toán (Algorithm Confusion).",
      recommendation: "Luôn chỉ định tường minh thuật toán ký an toàn, ví dụ: 'HS256', 'RS256' hoặc 'EdDSA'.",
    });
  } else if (alg.toLowerCase() === "none") {
    findings.push({
      id: "alg-none",
      category: "algorithm",
      severity: "critical",
      title: "Lỗ hổng nghiêm trọng: Thuật toán 'none' (Unsigned Token)",
      description: "Token sử dụng thuật toán 'none', nghĩa là token hoàn toàn không được ký và không có tính toàn vẹn (Integrity). Bất kỳ ai cũng có thể sửa đổi nội dung payload.",
      recommendation: "Cấu hình backend từ chối tuyệt đối `alg: none`. Sử dụng thuật toán HMAC-SHA256 ('HS256') hoặc bất đối xứng ('RS256', 'ES256').",
    });
  } else if (["hs256", "hs384", "hs512"].includes(alg.toLowerCase())) {
    findings.push({
      id: "alg-hmac",
      category: "algorithm",
      severity: "pass",
      title: `Thuật toán đối xứng tiêu chuẩn: ${alg}`,
      description: `Sử dụng hàm băm HMAC (${alg.toUpperCase()}). Cần đảm bảo Secret Key có độ dài tối thiểu 256-bit và lưu trữ bí mật tuyệt đối ở phía Server.`,
      recommendation: "Sử dụng khóa bí mật ngẫu nhiên có độ dài tối thiểu 32 ký tự (256-bit entropy). Không đặt secret trong mã nguồn frontend.",
    });
  } else if (["rs256", "rs384", "rs512", "es256", "es384", "ps256", "eddsa"].includes(alg.toLowerCase())) {
    findings.push({
      id: "alg-asym",
      category: "algorithm",
      severity: "pass",
      title: `Thuật toán bất đối xứng cao cấp: ${alg}`,
      description: `Sử dụng cặp khóa Public/Private Key. Rất an toàn cho kiến trúc Microservices và SSO / OAuth2.`,
      recommendation: "Xác thực chữ ký bằng Public Key và giữ Private Key bí mật trong Key Vault / KMS.",
    });
  } else {
    findings.push({
      id: "alg-unknown",
      category: "algorithm",
      severity: "warning",
      title: `Thuật toán lạ hoặc không phổ biến: ${alg}`,
      description: `Thuật toán '${alg}' không nằm trong nhóm thuật toán tiêu chuẩn thường dùng của RFC 7518.`,
      recommendation: "Kiểm tra xem thư viện JWT của hệ thống có hỗ trợ chính thức thuật toán này không.",
    });
  }

  // 2. SIGNATURE AUDIT
  if (!signatureB64) {
    if (alg && alg.toLowerCase() !== "none") {
      findings.push({
        id: "sig-missing",
        category: "signature",
        severity: "critical",
        title: "Thiếu phần chữ ký (Signature)",
        description: "Token khai báo thuật toán nhưng phần chữ ký bị bỏ trống. Token không có giá trị xác thực.",
        recommendation: "Đảm bảo token được ký hợp lệ trước khi gửi qua API.",
      });
    }
  } else {
    findings.push({
      id: "sig-present",
      category: "signature",
      severity: "pass",
      title: "Chữ ký số hiện diện",
      description: `Token có phần chữ ký mã hóa Base64URL (${signatureB64.length} ký tự).`,
      recommendation: "Sử dụng khung kiểm thử bên dưới để xác thực chữ ký với Secret Key.",
    });
  }

  // 3. EXPIRATION & TIMING AUDIT
  const exp = payload.exp;
  const nbf = payload.nbf;
  const iat = payload.iat;

  let hasExp = false;
  let isExpired = false;
  let expiresInSeconds = 0;
  let humanTimeRemaining = "";
  let expDate: Date | undefined;

  if (typeof exp === "number") {
    hasExp = true;
    expDate = new Date(exp * 1000);
    expiresInSeconds = exp - nowUnix;

    if (expiresInSeconds <= 0) {
      isExpired = true;
      const expiredAgoSeconds = Math.abs(expiresInSeconds);
      const mins = Math.floor(expiredAgoSeconds / 60);
      const hours = Math.floor(mins / 60);
      const days = Math.floor(hours / 24);

      humanTimeRemaining =
        days > 0
          ? `${days} ngày trước`
          : hours > 0
          ? `${hours} giờ trước`
          : `${mins} phút trước`;

      findings.push({
        id: "exp-expired",
        category: "expiration",
        severity: "warning",
        title: `Token đã hết hạn (${humanTimeRemaining})`,
        description: `Thời điểm hết hạn: ${expDate.toLocaleString("vi-VN")}. Hầu hết các API gateway và middleware sẽ từ chối token này với mã HTTP 401.`,
        recommendation: "Làm mới (Refresh) token hoặc cấp mới phiên đăng nhập cho người dùng.",
      });
    } else {
      const mins = Math.floor(expiresInSeconds / 60);
      const hours = Math.floor(mins / 60);
      const days = Math.floor(hours / 24);

      humanTimeRemaining =
        days > 0
          ? `Còn lại ${days} ngày`
          : hours > 0
          ? `Còn lại ${hours} giờ ${mins % 60}p`
          : `Còn lại ${mins} phút`;

      if (days > 30) {
        findings.push({
          id: "exp-too-long",
          category: "expiration",
          severity: "warning",
          title: `Thời gian sống của token quá dài (${days} ngày)`,
          description: `Access Token có hạn sử dụng quá dài tăng nguy cơ bị lạm dụng nếu token bị đánh cắp (Replay Attack).`,
          recommendation: "Access Token nên có thời hạn ngắn (15-60 phút). Sử dụng Refresh Token luân phiên để cấp mới.",
        });
      } else {
        findings.push({
          id: "exp-valid",
          category: "expiration",
          severity: "pass",
          title: `Hạn sử dụng hợp lệ (${humanTimeRemaining})`,
          description: `Hết hạn vào: ${expDate.toLocaleString("vi-VN")}.`,
          recommendation: "Thời hạn Access Token nằm trong ngưỡng bảo mật khuyến nghị.",
        });
      }
    }
  } else {
    findings.push({
      id: "exp-missing",
      category: "expiration",
      severity: "critical",
      title: "Thiếu trường thời gian hết hạn ('exp')",
      description: "Token không có trường `exp` sẽ tồn tại vĩnh viễn nếu không có danh sách đen (Blacklist). Nếu bị lộ, kẻ tấn công có thể truy cập vĩnh viễn.",
      recommendation: "Luôn thiết lập trường `exp` trong Payload cho mọi Access Token.",
    });
  }

  // Not Before (nbf) check
  let hasNbf = false;
  let isFutureValid = true;
  let nbfDate: Date | undefined;
  if (typeof nbf === "number") {
    hasNbf = true;
    nbfDate = new Date(nbf * 1000);
    if (nbf > nowUnix) {
      isFutureValid = false;
      findings.push({
        id: "nbf-future",
        category: "expiration",
        severity: "warning",
        title: "Token chưa đến thời điểm hiệu lực ('nbf')",
        description: `Trường 'nbf' đặt ở tương lai (${nbfDate.toLocaleString("vi-VN")}). Token này chưa được phép sử dụng.`,
        recommendation: "Kiểm tra sự lệch đồng hồ (Clock Skew) giữa máy chủ cấp phát và máy chủ xác thực.",
      });
    }
  }

  // Issued At (iat) check
  let hasIat = false;
  let iatDate: Date | undefined;
  if (typeof iat === "number") {
    hasIat = true;
    iatDate = new Date(iat * 1000);
    if (iat > nowUnix + 300) {
      findings.push({
        id: "iat-future",
        category: "expiration",
        severity: "warning",
        title: "Thời điểm phát hành ('iat') nằm ở tương lai",
        description: `Thời điểm phát hành ${iatDate.toLocaleString("vi-VN")} lớn hơn giờ hiện tại của máy khách.`,
        recommendation: "Đồng bộ thời gian máy chủ thông qua giao thức NTP.",
      });
    }
  } else {
    findings.push({
      id: "iat-missing",
      category: "claims",
      severity: "info",
      title: "Khuyên dùng thêm 'iat' (Issued At)",
      description: "Trường `iat` giúp xác định thời điểm tạo token, hỗ trợ tính năng vô hiệu hóa token phát hành trước thời điểm đổi mật khẩu.",
      recommendation: "Bổ sung `iat: Math.floor(Date.now() / 1000)` khi ký token.",
    });
  }

  // 4. CLAIMS BEST PRACTICES AUDIT (iss, aud, sub)
  const hasIss = typeof payload.iss === "string" && payload.iss.trim().length > 0;
  const hasAud = typeof payload.aud === "string" || Array.isArray(payload.aud);
  const hasSub = typeof payload.sub === "string" || typeof payload.sub === "number";

  if (!hasIss) {
    findings.push({
      id: "iss-missing",
      category: "claims",
      severity: "info",
      title: "Thiếu trường người phát hành ('iss')",
      description: "Không khai báo bên phát hành token (Issuer). Trong kiến trúc Microservices, `iss` giúp phân biệt nguồn gốc token.",
      recommendation: "Thêm `iss: 'https://auth.devforge.vn'` hoặc định danh dịch vụ xác thực.",
    });
  } else {
    findings.push({
      id: "iss-present",
      category: "claims",
      severity: "pass",
      title: `Người phát hành: ${payload.iss}`,
      description: "Có trường `iss` hợp lệ xác định nguồn gốc token.",
      recommendation: "Đảm bảo API Gateway luôn xác thực giá trị `iss` mong đợi.",
    });
  }

  if (!hasAud) {
    findings.push({
      id: "aud-missing",
      category: "claims",
      severity: "info",
      title: "Thiếu trường đối tượng thụ hưởng ('aud')",
      description: "Không khai báo Audience (`aud`). Token cấp cho một service có thể bị dùng nhầm sang service khác nếu không kiểm tra aud.",
      recommendation: "Thêm `aud: 'api.devforge.vn'` để giới hạn phạm vi dịch vụ được phép nhận token.",
    });
  } else {
    findings.push({
      id: "aud-present",
      category: "claims",
      severity: "pass",
      title: `Đối tượng thụ hưởng: ${Array.isArray(payload.aud) ? payload.aud.join(", ") : payload.aud}`,
      description: "Có trường `aud` giới hạn phạm vi truy cập.",
      recommendation: "Duy trì kiểm tra `aud` tại resource server.",
    });
  }

  if (!hasSub) {
    findings.push({
      id: "sub-missing",
      category: "claims",
      severity: "info",
      title: "Thiếu trường chủ thể ('sub')",
      description: "Trường `sub` thường dùng để chứa User ID hoặc Client ID duy nhất của chủ sở hữu token.",
      recommendation: "Thêm `sub: 'usr_98124'` để định danh chủ thể theo chuẩn RFC 7519.",
    });
  }

  // 5. DATA LEAK / SENSITIVE CLAIMS AUDIT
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

  const payloadKeys = Object.keys(payload);
  const leakedKeys = payloadKeys.filter((k) =>
    SENSITIVE_KEYWORDS.some((kw) => k.toLowerCase().includes(kw))
  );

  if (leakedKeys.length > 0) {
    findings.push({
      id: "sensitive-data-leak",
      category: "data_leak",
      severity: "critical",
      title: `Cảnh báo rò rỉ dữ liệu nhạy cảm (${leakedKeys.join(", ")})`,
      description: `Payload của JWT chỉ được mã hóa Base64URL, bất kỳ ai có token đều đọc được plaintext. Phát hiện trường nhạy cảm: '${leakedKeys.join("', '")}'.`,
      recommendation: "TUYỆT ĐỐI không lưu mật khẩu, thông tin thẻ tín dụng hoặc bí mật trong JWT Payload. Chỉ lưu User ID, Role và Metadata không nhạy cảm.",
    });
  }

  // Calculate Security Score
  let score = 100;
  for (const f of findings) {
    if (f.severity === "critical") score -= 35;
    else if (f.severity === "warning") score -= 15;
    else if (f.severity === "info") score -= 5;
  }
  score = Math.max(0, Math.min(100, score));

  const level: "secure" | "warning" | "critical" =
    score >= 80 ? "secure" : score >= 50 ? "warning" : "critical";

  const criticalCount = findings.filter((f) => f.severity === "critical").length;
  const warningCount = findings.filter((f) => f.severity === "warning").length;
  const passCount = findings.filter((f) => f.severity === "pass").length;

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
      humanTimeRemaining,
      expDate,
      nbfDate,
      iatDate,
    },
    criticalCount,
    warningCount,
    passCount,
  };
}

// Client-side HMAC-SHA256 Signature Verification via Web Crypto API
export async function verifyHmacSha256(
  headerB64: string,
  payloadB64: string,
  signatureB64: string,
  secretKey: string
): Promise<{ isValid: boolean; message: string }> {
  if (!secretKey) {
    return {
      isValid: false,
      message: "Vui lòng nhập Secret Key để xác thực chữ ký.",
    };
  }

  if (!signatureB64) {
    return {
      isValid: false,
      message: "Token không có chữ ký để xác thực.",
    };
  }

  try {
    const enc = new TextEncoder();
    const keyData = enc.encode(secretKey);

    const cryptoKey = await window.crypto.subtle.importKey(
      "raw",
      keyData as unknown as BufferSource,
      { name: "HMAC", hash: { name: "SHA-256" } },
      false,
      ["verify"]
    );

    const dataBytes = enc.encode(`${headerB64}.${payloadB64}`);
    const sigBytes = base64UrlToUint8Array(signatureB64);

    const isValid = await window.crypto.subtle.verify(
      "HMAC",
      cryptoKey,
      sigBytes as unknown as BufferSource,
      dataBytes as unknown as BufferSource
    );

    return {
      isValid,
      message: isValid
        ? "Chữ ký hợp lệ! Token toàn vẹn và khớp chính xác với Secret Key."
        : "Chữ ký không hợp lệ! Secret Key bị sai hoặc Payload/Header đã bị chỉnh sửa.",
    };
  } catch (err: any) {
    return {
      isValid: false,
      message: `Lỗi xác thực Web Crypto: ${err?.message || "Dữ liệu chữ ký không đúng định dạng."}`,
    };
  }
}

// Client-side HMAC-SHA256 Signature Generator
export async function signHmacSha256(
  headerObj: Record<string, any>,
  payloadObj: Record<string, any>,
  secretKey: string
): Promise<string> {
  const enc = new TextEncoder();
  const headerB64 = base64UrlEncode(JSON.stringify(headerObj));
  const payloadB64 = base64UrlEncode(JSON.stringify(payloadObj));
  const signingInput = `${headerB64}.${payloadB64}`;

  const keyData = enc.encode(secretKey);
  const cryptoKey = await window.crypto.subtle.importKey(
    "raw",
    keyData as unknown as BufferSource,
    { name: "HMAC", hash: { name: "SHA-256" } },
    false,
    ["sign"]
  );

  const signatureBuffer = await window.crypto.subtle.sign(
    "HMAC",
    cryptoKey,
    enc.encode(signingInput) as unknown as BufferSource
  );

  const sigBytes = new Uint8Array(signatureBuffer);
  let binary = "";
  for (let i = 0; i < sigBytes.byteLength; i++) {
    binary += String.fromCharCode(sigBytes[i]);
  }
  const signatureB64 = btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  return `${signingInput}.${signatureB64}`;
}

// Educational Presets for Quick Testing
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
    descVi: "Đầy đủ iss, aud, sub, exp còn hạn, chữ ký hợp lệ với secret key.",
    descEn: "Standard token with valid claims, future expiration, and valid HMAC-SHA256 signature.",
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
    descVi: "Khai báo alg: none, không có chữ ký. Lỗ hổng nổi tiếng cho phép giả mạo danh tính.",
    descEn: "Unsigned token with alg: none. Critical security flaw allowing arbitrary claim tampering.",
    secretHint: "",
    token:
      "eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0." +
      "eyJzdWIiOiJhZG1pbiIsImlzcyI6Imh0dHBzOi8vYXV0aC5leGFtcGxlLmNvbSIsImFkbWluIjp0cnVlLCJpYXQiOjE3OTAwMDAwMDAsImV4cCI6MTg5MDAwMDAwMH0.",
  },
  {
    id: "vuln-expired",
    nameVi: "Token đã hết hạn (Expired Token)",
    nameEn: "Expired Token",
    descVi: "Trường exp nằm trong quá khứ. Hầu hết API Gateway sẽ từ chối với HTTP 401.",
    descEn: "Token with exp in the past. Real-world API gateways will reject with HTTP 401.",
    secretHint: "my-secret-key-123",
    token:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." +
      "eyJzdWIiOiJ1c3JfMTIzNDUiLCJpc3MiOiJkZXZmb3JnZS1pZHAiLCJhdWQiOiJkZXZmb3JnZS1hcGkiLCJpYXQiOjE2MDk0NTkyMDAsImV4cCI6MTYwOTQ2MjgwMH0." +
      "7Xk1V9N3yQ2A5B8c0D-eF4G7hI1jK3lM5nO7pQ9rS1t",
  },
  {
    id: "vuln-data-leak",
    nameVi: "Rò rỉ dữ liệu nhạy cảm (Data Leak)",
    nameEn: "Sensitive Data in Payload",
    descVi: "Lưu plaintext password và số thẻ tín dụng trong Payload mà không mã hóa JWE.",
    descEn: "Stores plaintext password and credit card number inside base64url payload.",
    secretHint: "secret-key",
    token:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." +
      "eyJzdWIiOiJ1c3JfODg4IiwidXNlcm5hbWUiOiJhZG1pbiIsInBhc3N3b3JkIjoicEBzc3cwcmQxMjMiLCJjcmVkaXRfY2FyZCI6IjQxMTExMTExMTExMTExMTEiLCJleHAiOjE4OTAwMDAwMDB9." +
      "3Lq0w2e4r6t8y1u3i5o7p9a1s3d5f7g9h1j3k5l7z9x",
  },
];
