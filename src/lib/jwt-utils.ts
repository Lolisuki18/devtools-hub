export interface JwtHeader {
  alg: string;
  typ?: string;
  kid?: string;
  cty?: string;
  [key: string]: unknown;
}

export interface JwtPayload {
  iss?: string;
  sub?: string;
  aud?: string | string[];
  exp?: number | string;
  nbf?: number | string;
  iat?: number | string;
  jti?: string;
  [key: string]: unknown;
}

export interface JwtStandardClaimInfo {
  key: string;
  labelVi: string;
  labelEn: string;
  descriptionVi: string;
  descriptionEn: string;
  value: string;
  formattedDate?: string;
}

export interface JwtDecodeResult {
  isValid: boolean;
  error?: string;
  rawToken: string;
  rawHeader: string;
  rawPayload: string;
  rawSignature: string;
  header: JwtHeader | null;
  payload: JwtPayload | null;
  headerJsonFormatted: string;
  payloadJsonFormatted: string;
  algorithm: string;
  tokenType: string;
  hasExpiration: boolean;
  isExpired: boolean;
  expirationDate: Date | null;
  issuedAtDate: Date | null;
  notBeforeDate: Date | null;
  timeRemainingVi: string;
  timeRemainingEn: string;
  claimsBreakdown: JwtStandardClaimInfo[];
}

export interface JwtPreset {
  id: string;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
  token: string;
  secret: string;
}

/**
 * Standard Base64Url decode with UTF-8 support
 */
export function base64UrlDecode(str: string): string {
  let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  while (base64.length % 4) {
    base64 += "=";
  }

  try {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    throw new Error("Base64Url string không hợp lệ");
  }
}

export function base64UrlToUint8Array(str: string): Uint8Array<ArrayBuffer> {
  let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  while (base64.length % 4) {
    base64 += "=";
  }
  const binary = atob(base64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Format relative duration (e.g. "Còn 2 giờ 15 phút" or "Đã hết hạn 3 ngày trước")
 */
function formatRelativeTime(secondsDiff: number, language: "vi" | "en"): string {
  const isPast = secondsDiff < 0;
  const absSeconds = Math.abs(secondsDiff);

  const days = Math.floor(absSeconds / 86400);
  const hours = Math.floor((absSeconds % 86400) / 3600);
  const minutes = Math.floor((absSeconds % 3600) / 60);
  const seconds = Math.floor(absSeconds % 60);

  let timeString = "";
  if (days > 0) {
    timeString =
      language === "vi"
        ? `${days} ngày ${hours} giờ`
        : `${days}d ${hours}h`;
  } else if (hours > 0) {
    timeString =
      language === "vi"
        ? `${hours} giờ ${minutes} phút`
        : `${hours}h ${minutes}m`;
  } else if (minutes > 0) {
    timeString =
      language === "vi"
        ? `${minutes} phút ${seconds} giây`
        : `${minutes}m ${seconds}s`;
  } else {
    timeString =
      language === "vi"
        ? `${seconds} giây`
        : `${seconds}s`;
  }

  if (isPast) {
    return language === "vi"
      ? `Đã hết hạn ${timeString} trước`
      : `Expired ${timeString} ago`;
  }

  return language === "vi"
    ? `Còn hiệu lực trong ${timeString}`
    : `Expires in ${timeString}`;
}

function formatDate(date: Date): string {
  try {
    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2, "0");
    const d = String(date.getUTCDate()).padStart(2, "0");
    const hh = String(date.getUTCHours()).padStart(2, "0");
    const mm = String(date.getUTCMinutes()).padStart(2, "0");
    const ss = String(date.getUTCSeconds()).padStart(2, "0");
    return `${y}-${m}-${d} ${hh}:${mm}:${ss} UTC`;
  } catch {
    return date.toISOString();
  }
}

/**
 * Main JWT decoder function
 */
export function decodeJwt(rawToken: string, language: "vi" | "en" = "vi"): JwtDecodeResult {
  const trimmed = rawToken.trim();

  if (!trimmed) {
    return {
      isValid: false,
      rawToken: "",
      rawHeader: "",
      rawPayload: "",
      rawSignature: "",
      header: null,
      payload: null,
      headerJsonFormatted: "",
      payloadJsonFormatted: "",
      algorithm: "none",
      tokenType: "JWT",
      hasExpiration: false,
      isExpired: false,
      expirationDate: null,
      issuedAtDate: null,
      notBeforeDate: null,
      timeRemainingVi: "",
      timeRemainingEn: "",
      claimsBreakdown: [],
    };
  }

  const parts = trimmed.split(".");

  if (parts.length !== 3) {
    return {
      isValid: false,
      error:
        language === "vi"
          ? "Token JWT không đúng định dạng. Cần có 3 phần ngăn cách bởi dấu chấm (Header.Payload.Signature)."
          : "Invalid JWT format. Must contain 3 parts separated by dots (Header.Payload.Signature).",
      rawToken: trimmed,
      rawHeader: parts[0] || "",
      rawPayload: parts[1] || "",
      rawSignature: parts[2] || "",
      header: null,
      payload: null,
      headerJsonFormatted: "",
      payloadJsonFormatted: "",
      algorithm: "none",
      tokenType: "JWT",
      hasExpiration: false,
      isExpired: false,
      expirationDate: null,
      issuedAtDate: null,
      notBeforeDate: null,
      timeRemainingVi: "",
      timeRemainingEn: "",
      claimsBreakdown: [],
    };
  }

  let header: JwtHeader | null = null;
  let payload: JwtPayload | null = null;
  let headerJson = "";
  let payloadJson = "";

  try {
    const decodedHeaderStr = base64UrlDecode(parts[0]);
    header = JSON.parse(decodedHeaderStr);
    headerJson = JSON.stringify(header, null, 2);
  } catch {
    return {
      isValid: false,
      error:
        language === "vi"
          ? "Không thể giải mã phần Header (Base64Url hoặc cú pháp JSON không hợp lệ)."
          : "Failed to decode Header (Invalid Base64Url or JSON).",
      rawToken: trimmed,
      rawHeader: parts[0],
      rawPayload: parts[1],
      rawSignature: parts[2],
      header: null,
      payload: null,
      headerJsonFormatted: "",
      payloadJsonFormatted: "",
      algorithm: "none",
      tokenType: "JWT",
      hasExpiration: false,
      isExpired: false,
      expirationDate: null,
      issuedAtDate: null,
      notBeforeDate: null,
      timeRemainingVi: "",
      timeRemainingEn: "",
      claimsBreakdown: [],
    };
  }

  try {
    const decodedPayloadStr = base64UrlDecode(parts[1]);
    payload = JSON.parse(decodedPayloadStr);
    payloadJson = JSON.stringify(payload, null, 2);
  } catch {
    return {
      isValid: false,
      error:
        language === "vi"
          ? "Không thể giải mã phần Payload (Base64Url hoặc cú pháp JSON không hợp lệ)."
          : "Failed to decode Payload (Invalid Base64Url or JSON).",
      rawToken: trimmed,
      rawHeader: parts[0],
      rawPayload: parts[1],
      rawSignature: parts[2],
      header,
      payload: null,
      headerJsonFormatted: headerJson,
      payloadJsonFormatted: "",
      algorithm: (header?.alg as string) || "none",
      tokenType: (header?.typ as string) || "JWT",
      hasExpiration: false,
      isExpired: false,
      expirationDate: null,
      issuedAtDate: null,
      notBeforeDate: null,
      timeRemainingVi: "",
      timeRemainingEn: "",
      claimsBreakdown: [],
    };
  }

  // Calculate Expiration directly from user payload's `exp` claim
  const nowInSeconds = Math.floor(Date.now() / 1000);
  let hasExpiration = false;
  let isExpired = false;
  let expirationDate: Date | null = null;
  let timeRemainingVi = "";
  let timeRemainingEn = "";

  const expRaw = payload?.exp;
  let expNum = NaN;
  if (typeof expRaw === "number") {
    expNum = expRaw;
  } else if (typeof expRaw === "string") {
    const val = Number(expRaw.trim());
    if (!isNaN(val)) expNum = val;
  }

  if (!isNaN(expNum) && expNum > 0) {
    hasExpiration = true;
    expirationDate = new Date(expNum * 1000);
    const diff = expNum - nowInSeconds;
    isExpired = diff <= 0;
    timeRemainingVi = formatRelativeTime(diff, "vi");
    timeRemainingEn = formatRelativeTime(diff, "en");
  }

  const iatRaw = payload?.iat;
  let iatNum = NaN;
  if (typeof iatRaw === "number") {
    iatNum = iatRaw;
  } else if (typeof iatRaw === "string") {
    const val = Number(iatRaw.trim());
    if (!isNaN(val)) iatNum = val;
  }

  let issuedAtDate: Date | null = null;
  if (!isNaN(iatNum) && iatNum > 0) {
    issuedAtDate = new Date(iatNum * 1000);
  }

  const nbfRaw = payload?.nbf;
  let nbfNum = NaN;
  if (typeof nbfRaw === "number") {
    nbfNum = nbfRaw;
  } else if (typeof nbfRaw === "string") {
    const val = Number(nbfRaw.trim());
    if (!isNaN(val)) nbfNum = val;
  }

  let notBeforeDate: Date | null = null;
  if (!isNaN(nbfNum) && nbfNum > 0) {
    notBeforeDate = new Date(nbfNum * 1000);
  }

  // Standard Claims RFC 7519 Breakdown
  const claimsBreakdown: JwtStandardClaimInfo[] = [];

  const standardDescriptions: Record<
    string,
    { labelVi: string; labelEn: string; descVi: string; descEn: string }
  > = {
    iss: {
      labelVi: "Nhà phát hành (Issuer)",
      labelEn: "Issuer",
      descVi: "Xác định đơn vị hoặc dịch vụ đã cấp token này.",
      descEn: "Identifies the principal that issued the JWT.",
    },
    sub: {
      labelVi: "Chủ thể (Subject / User ID)",
      labelEn: "Subject",
      descVi: "Định danh duy nhất của người dùng hoặc đối tượng được chứng thực.",
      descEn: "Identifies the principal that is the subject of the JWT.",
    },
    aud: {
      labelVi: "Khán giả thụ hưởng (Audience)",
      labelEn: "Audience",
      descVi: "Xác định các bên tiếp nhận hợp lệ có thể sử dụng token này.",
      descEn: "Identifies the recipients that the JWT is intended for.",
    },
    exp: {
      labelVi: "Thời gian hết hạn (Expiration Time)",
      labelEn: "Expiration Time",
      descVi: "Thời điểm token này hết giá trị sử dụng (tính theo Unix timestamp).",
      descEn: "Expiration time on or after which the JWT MUST NOT be accepted.",
    },
    nbf: {
      labelVi: "Không sử dụng trước (Not Before)",
      labelEn: "Not Before",
      descVi: "Token chỉ bắt đầu có hiệu lực kể từ thời điểm này.",
      descEn: "Time before which the JWT MUST NOT be accepted for processing.",
    },
    iat: {
      labelVi: "Thời điểm phát hành (Issued At)",
      labelEn: "Issued At",
      descVi: "Thời điểm token được tạo ra (tính theo Unix timestamp).",
      descEn: "Identifies the time at which the JWT was issued.",
    },
    jti: {
      labelVi: "JWT ID duy nhất",
      labelEn: "JWT ID",
      descVi: "Mã định danh duy nhất của token, thường dùng để chống tấn công phát lại (replay attack).",
      descEn: "Unique identifier for the JWT to prevent replay attacks.",
    },
  };

  if (payload) {
    for (const [key, val] of Object.entries(payload)) {
      const meta = standardDescriptions[key];
      const valStr = typeof val === "object" ? JSON.stringify(val) : String(val);

      let formattedDate: string | undefined;
      const numVal =
        typeof val === "number"
          ? val
          : typeof val === "string" && !isNaN(Number(val)) && val.trim() !== ""
            ? Number(val)
            : NaN;

      if ((key === "exp" || key === "iat" || key === "nbf") && !isNaN(numVal) && numVal > 0) {
        formattedDate = formatDate(new Date(numVal * 1000));
      }

      if (meta) {
        claimsBreakdown.push({
          key,
          labelVi: meta.labelVi,
          labelEn: meta.labelEn,
          descriptionVi: meta.descVi,
          descriptionEn: meta.descEn,
          value: valStr,
          formattedDate,
        });
      } else {
        claimsBreakdown.push({
          key,
          labelVi: `Thuộc tính tùy biến: "${key}"`,
          labelEn: `Custom Claim: "${key}"`,
          descriptionVi: "Dữ liệu ứng dụng bổ sung được lưu trữ bên trong token.",
          descriptionEn: "Application-specific metadata or permission claim.",
          value: valStr,
        });
      }
    }
  }

  return {
    isValid: true,
    rawToken: trimmed,
    rawHeader: parts[0],
    rawPayload: parts[1],
    rawSignature: parts[2],
    header,
    payload,
    headerJsonFormatted: headerJson,
    payloadJsonFormatted: payloadJson,
    algorithm: (header?.alg as string) || "none",
    tokenType: (header?.typ as string) || "JWT",
    hasExpiration,
    isExpired,
    expirationDate,
    issuedAtDate,
    notBeforeDate,
    timeRemainingVi,
    timeRemainingEn,
    claimsBreakdown,
  };
}


/**
 * Convert PEM string to Uint8Array DER binary for Web Crypto API
 */
export function pemToDer(pem: string): Uint8Array<ArrayBuffer> {
  const b64 = pem
    .replace(/-----BEGIN [^-]+-----/g, "")
    .replace(/-----END [^-]+-----/g, "")
    .replace(/\s+/g, "");
  return base64UrlToUint8Array(b64);
}

/**
 * Verify JWT signatures supporting both HMAC (HS256/384/512) and RSA (RS256/384/512)
 */
export async function verifyJwtSignature(
  rawToken: string,
  keyOrSecret: string,
  isBase64Secret = false
): Promise<{
  status: "verified" | "invalid" | "unsupported" | "empty";
  messageVi: string;
  messageEn: string;
}> {
  const trimmedToken = rawToken.trim();
  const trimmedKey = keyOrSecret.trim();

  if (!trimmedKey) {
    return {
      status: "empty",
      messageVi: "Nhập khóa bí mật (Secret Key hoặc Public Key PEM) để kiểm tra tính toàn vẹn của chữ ký.",
      messageEn: "Enter secret key or PEM public key to verify token signature.",
    };
  }

  const parts = trimmedToken.split(".");
  if (parts.length !== 3) {
    return {
      status: "invalid",
      messageVi: "Token không đủ 3 phần để xác thực chữ ký.",
      messageEn: "Token does not have 3 parts.",
    };
  }

  let alg = "HS256";
  let kid: string | undefined;
  try {
    const headerObj = JSON.parse(base64UrlDecode(parts[0]));
    alg = headerObj.alg || "HS256";
    kid = typeof headerObj.kid === "string" ? headerObj.kid : undefined;
  } catch {
    return {
      status: "invalid",
      messageVi: "Header của token không hợp lệ.",
      messageEn: "Invalid token header.",
    };
  }

  // A JWK or a JWKS (JSON) instead of a PEM: pick the key by kid and verify with WebCrypto.
  if (trimmedKey.startsWith("{")) return verifyWithJwk(parts, alg, kid, trimmedKey);

  // Case 1: HMAC Algorithms (HS256, HS384, HS512)
  if (alg === "HS256" || alg === "HS384" || alg === "HS512") {
    const hashName = alg === "HS384" ? "SHA-384" : alg === "HS512" ? "SHA-512" : "SHA-256";

    try {
      let keyBytes: BufferSource;
      if (isBase64Secret) {
        keyBytes = base64UrlToUint8Array(trimmedKey);
      } else {
        keyBytes = new TextEncoder().encode(trimmedKey) as BufferSource;
      }

      const cryptoKey = await window.crypto.subtle.importKey(
        "raw",
        keyBytes,
        { name: "HMAC", hash: { name: hashName } },
        false,
        ["sign", "verify"]
      );

      const messageData = new TextEncoder().encode(`${parts[0]}.${parts[1]}`) as BufferSource;
      const signatureBytes = base64UrlToUint8Array(parts[2]) as BufferSource;

      const isValid = await window.crypto.subtle.verify(
        "HMAC",
        cryptoKey,
        signatureBytes,
        messageData
      );

      if (isValid) {
        return {
          status: "verified",
          messageVi: `Chữ ký ${alg} hợp lệ! Token toàn vẹn và khớp chính xác với Secret Key.`,
          messageEn: `${alg} signature verified! Matches the Secret Key.`,
        };
      }

      return {
        status: "invalid",
        messageVi: `Chữ ký ${alg} không hợp lệ! Secret Key không khớp hoặc nội dung token đã bị thay đổi.`,
        messageEn: `Invalid ${alg} signature! Secret Key does not match or token was modified.`,
      };
    } catch (err) {
      return {
        status: "invalid",
        messageVi: "Lỗi trong quá trình tính toán chữ ký: " + (err instanceof Error ? err.message : String(err)),
        messageEn: "Failed to compute HMAC verification: " + (err instanceof Error ? err.message : String(err)),
      };
    }
  }

  // Case 2: RSA Algorithms (RS256, RS384, RS512)
  if (alg === "RS256" || alg === "RS384" || alg === "RS512") {
    const hashName = alg === "RS384" ? "SHA-384" : alg === "RS512" ? "SHA-512" : "SHA-256";

    try {
      const spkiBytes = pemToDer(trimmedKey);
      const cryptoKey = await window.crypto.subtle.importKey(
        "spki",
        spkiBytes as BufferSource,
        { name: "RSASSA-PKCS1-v1_5", hash: { name: hashName } },
        false,
        ["verify"]
      );

      const messageData = new TextEncoder().encode(`${parts[0]}.${parts[1]}`) as BufferSource;
      const signatureBytes = base64UrlToUint8Array(parts[2]) as BufferSource;

      const isValid = await window.crypto.subtle.verify(
        "RSASSA-PKCS1-v1_5",
        cryptoKey,
        signatureBytes,
        messageData
      );

      if (isValid) {
        return {
          status: "verified",
          messageVi: `Chữ ký ${alg} hợp lệ! Khớp hoàn hảo với Public Key (PEM) đã cung cấp.`,
          messageEn: `${alg} signature verified! Matches the provided RSA Public Key.`,
        };
      }

      return {
        status: "invalid",
        messageVi: `Chữ ký ${alg} không hợp lệ! Public Key không khớp hoặc token đã bị sửa đổi.`,
        messageEn: `Invalid ${alg} signature! RSA Public Key does not match.`,
      };
    } catch {
      return {
        status: "invalid",
        messageVi: "Định dạng Public Key không hợp lệ. Vui lòng dán đúng chuẩn PEM (-----BEGIN PUBLIC KEY-----).",
        messageEn: "Invalid Public Key format. Please provide standard PEM format (-----BEGIN PUBLIC KEY-----).",
      };
    }
  }

  return {
    status: "unsupported",
    messageVi: `Thuật toán "${alg}" hiện chưa được hỗ trợ xác thực trực tiếp trên trình duyệt (chỉ hỗ trợ HMAC và RSA).`,
    messageEn: `Algorithm "${alg}" is not supported for verification in browser (supports HMAC & RSA).`,
  };
}

type VerifyOutcome = Awaited<ReturnType<typeof verifyJwtSignature>>;

const fail = (messageVi: string, messageEn: string): VerifyOutcome => ({ status: "invalid", messageVi, messageEn });

/** Picks the key of a JWKS that matches the token (kid first; a lone key is used when the token has no kid). */
export function selectJwk(jwksText: string, kid: string | undefined): { jwk: JsonWebKey & { kid?: string }; keyCount: number } | null {
  let data: unknown;
  try {
    data = JSON.parse(jwksText);
  } catch {
    return null;
  }
  const record = data as { keys?: unknown } | null;
  const keys: (JsonWebKey & { kid?: string })[] = Array.isArray(record?.keys) ? (record.keys as (JsonWebKey & { kid?: string })[]) : record && typeof record === "object" ? [record as JsonWebKey] : [];
  const usable = keys.filter((k) => k && typeof k === "object" && typeof k.kty === "string");
  if (usable.length === 0) return null;
  const byKid = kid ? usable.find((k) => k.kid === kid) : undefined;
  if (byKid) return { jwk: byKid, keyCount: usable.length };
  if (!kid && usable.length === 1) return { jwk: usable[0], keyCount: 1 };
  return null;
}

const JWK_ALGS: Record<string, { import: RsaHashedImportParams | EcKeyImportParams; verify: AlgorithmIdentifier | EcdsaParams; kty: string }> = {
  RS256: { import: { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, verify: { name: "RSASSA-PKCS1-v1_5" }, kty: "RSA" },
  RS384: { import: { name: "RSASSA-PKCS1-v1_5", hash: "SHA-384" }, verify: { name: "RSASSA-PKCS1-v1_5" }, kty: "RSA" },
  RS512: { import: { name: "RSASSA-PKCS1-v1_5", hash: "SHA-512" }, verify: { name: "RSASSA-PKCS1-v1_5" }, kty: "RSA" },
  PS256: { import: { name: "RSA-PSS", hash: "SHA-256" }, verify: { name: "RSA-PSS", saltLength: 32 } as AlgorithmIdentifier, kty: "RSA" },
  PS384: { import: { name: "RSA-PSS", hash: "SHA-384" }, verify: { name: "RSA-PSS", saltLength: 48 } as AlgorithmIdentifier, kty: "RSA" },
  PS512: { import: { name: "RSA-PSS", hash: "SHA-512" }, verify: { name: "RSA-PSS", saltLength: 64 } as AlgorithmIdentifier, kty: "RSA" },
  ES256: { import: { name: "ECDSA", namedCurve: "P-256" }, verify: { name: "ECDSA", hash: "SHA-256" }, kty: "EC" },
  ES384: { import: { name: "ECDSA", namedCurve: "P-384" }, verify: { name: "ECDSA", hash: "SHA-384" }, kty: "EC" },
};

async function verifyWithJwk(parts: string[], alg: string, kid: string | undefined, jwksText: string): Promise<VerifyOutcome> {
  const picked = selectJwk(jwksText, kid);
  if (!picked) {
    return fail(
      kid ? `Không có khóa nào trong JWKS có kid "${kid}" (token yêu cầu kid này).` : "Token không có kid nên cần đúng một khóa; JWKS này có nhiều khóa hoặc không đọc được.",
      kid ? `No key in the JWKS has kid "${kid}" (the token asks for it).` : "The token has no kid, so exactly one key is needed; this JWKS has several keys or could not be read."
    );
  }
  const spec = JWK_ALGS[alg];
  if (!spec) {
    return { status: "unsupported", messageVi: `Thuật toán "${alg}" chưa được hỗ trợ khi dùng JWK (hỗ trợ RS, PS và ES256/ES384).`, messageEn: `Algorithm "${alg}" is not supported with a JWK (RS, PS and ES256/ES384 are).` };
  }
  if (picked.jwk.kty !== spec.kty) {
    return fail(`Khóa JWK loại ${picked.jwk.kty} không dùng được cho ${alg}.`, `A ${picked.jwk.kty} JWK cannot verify ${alg}.`);
  }
  try {
    // Only the public part is needed; drop private members and key_ops/use so import does not reject the usage.
    const { kty, n, e, crv, x, y } = picked.jwk;
    const publicJwk: JsonWebKey = kty === "RSA" ? { kty, n, e } : { kty, crv, x, y };
    const cryptoKey = await window.crypto.subtle.importKey("jwk", publicJwk, spec.import, false, ["verify"]);
    const ok = await window.crypto.subtle.verify(
      spec.verify,
      cryptoKey,
      base64UrlToUint8Array(parts[2]) as BufferSource,
      new TextEncoder().encode(`${parts[0]}.${parts[1]}`) as BufferSource
    );
    const keyNote = picked.jwk.kid ? ` (kid ${picked.jwk.kid})` : "";
    return ok
      ? { status: "verified", messageVi: `Chữ ký ${alg} hợp lệ với khóa JWKS${keyNote}.`, messageEn: `${alg} signature verified with the JWKS key${keyNote}.` }
      : fail(`Chữ ký ${alg} không khớp với khóa JWKS${keyNote}, hoặc token đã bị sửa.`, `The ${alg} signature does not match the JWKS key${keyNote}, or the token was modified.`);
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    return fail("JWK không hợp lệ: " + detail, "Invalid JWK: " + detail);
  }
}

export const verifyJwtHmac = verifyJwtSignature;

/**
 * Rich Sample Presets for Developer Testing
 */
export const JWT_PRESETS: JwtPreset[] = [
  {
    id: "auth-token-active",
    titleVi: "Token Xác Thực (HS256 - Active)",
    titleEn: "Authentication Token (HS256 - Active)",
    descriptionVi: "Token đăng nhập tiêu chuẩn có quyền admin, email và thời gian hết hạn trong tương lai",
    descriptionEn: "Standard login token with admin role, email, and active future expiration",
    token:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfMGExYjJjM2Q0ZSIsIm5hbWUiOiJMw6ogTmd1eeG7hW4gQW4gTmluaCIsImVtYWlsIjoibGVuaW5oMjAwNEBnbWFpbC5jb20iLCJyb2xlIjoiYWRtaW4iLCJwZXJtaXNzaW9ucyI6WyJyZWFkOndvcmtzcGFjZSIsIndyaXRlOnByb2plY3RzIiwiYWRtaW46c3lzdGVtIl0sImlzcyI6Imh0dHBzOi8vYXV0aC5kZXZ0b29scy1odWIuZGV2IiwiYXVkIjoiZGV2dG9vbHMtaHViLWFwaSIsImlhdCI6MTc1OTI3NjgwMCwiZXhwIjoxODU0MDAwMDAwfQ.gP0w3v8k2t_E6V8wT7bL8P5k0q4r_z9Y1x6W2y8Z3cI",
    secret: "your-256-bit-secret",
  },
  {
    id: "expired-token",
    titleVi: "Token Đã Hết Hạn (Expired Token)",
    titleEn: "Expired Token (HS256)",
    descriptionVi: "Mẫu token có thời điểm exp trong quá khứ để kiểm tra giao diện cảnh báo hết hạn",
    descriptionEn: "Sample token with expiration in the past to test expiration alerts and relative time",
    token:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfbGVnYWN5Xzk5OSIsIm5hbWUiOiJKb2huIERvZSIsImVtYWlsIjoiam9obkBleGFtcGxlLmNvbSIsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE1MTYzMjU0MjJ9.4zC4mO9hZp7VdJdD6kZ3f3d5x1F2w8e4_testSignature",
    secret: "super-secret-key-123",
  },
  {
    id: "oauth-openid",
    titleVi: "Google / OAuth ID Token (RS256)",
    titleEn: "OAuth ID Token (RS256 - Public Key)",
    descriptionVi: "Token thuật toán RSA (RS256) kèm sẵn khóa Public Key dạng PEM để xác thực chữ ký thực tế",
    descriptionEn: "Real RSA (RS256) token with matching PEM Public Key for live signature verification",
    token:
      "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Imdvb2dsZS1vYXV0aC1kZW1vLWtleSJ9.eyJpc3MiOiJodHRwczovL2FjY291bnRzLmdvb2dsZS5jb20iLCJzdWIiOiIxMDk4MjM3NDY1MjgxOTI4Mzc0NjUiLCJhdWQiOiJteS1jbGllbnQtYXBwLmFwcHMuZ29vZ2xldXNlcmNvbnRlbnQuY29tIiwiZW1haWwiOiJkZXZlbG9wZXJAZXhhbXBsZS5jb20iLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwibmFtZSI6IkFuIE5pbmggTGUiLCJwaWN0dXJlIjoiaHR0cHM6Ly9saDMuZ29vZ2xldXNlcmNvbnRlbnQuY29tL2EvZGVmYXVsdCIsImlhdCI6MTc5MDgxNDE3NCwiZXhwIjoxNzkwODI0OTc0fQ.Uhx1kcOag87YFn5b9JRhmhv0PI_EKM2Ne9xDYUiVqbCoJeum8PZVd5U7H26pkf2YOFtcnE94iIp3oS2ct4w8OZG39ViFyjIZ6lAiyXotM8ETvHM6yDiccQSwOdj6scDDIsuP3jKZ8JetlUrO_ZerAwFS1AOtsT5VhnUp08kF3Uoow0h1Iktsj7ugcL5IovVwrFqlw5wuruoN5VrTK-fHfjvpMCPRZ2HNACUb6dhsyKQoE9YFqILLMeoABTRI68QN9BCXnJJHUi5iL0LU6pcan2aLMqbYI6YTs7xI4MDWRyPRMVcIM0pCvsyMh3jgfOyC20jFXOe0x8qM2uGdB3AewA",
    secret:
      "-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEArR0otKdTGAjdhioe+qXd\nun+h1vYOYpSvQNF037Od92G7rd6M3Q2pC3U1FIOaCmp7t99I7p0MRY3dguTa1Ena\nv45bwPK/h4J3TOiowV2CUtWEV73zbuzFV6fhho9vmHomi1KmUe9nK2oR3rFUpwiS\nmMNqh7rp8W5t2sf5BnJmQHiQS4yl4/2as1q83C8JwkopJN4IJarNBgO6kES2jqeC\nMEcD+7zJkmYFMwy7Lat3Kdmt27ElOrV3q+CLUAA3BVw44xXVzQEwV2+xYdwtWRQv\nLbsMgMBbl++gWRm3mvyap9dP0ySPO2CLNEybM9JG5rVeTVm0Ux74+c3SCu8jQ6nD\nuwIDAQAB\n-----END PUBLIC KEY-----",
  },
  {
    id: "microservice-api",
    titleVi: "Microservice M2M Service Token (HS512)",
    titleEn: "Microservice M2M Service Token (HS512)",
    descriptionVi: "Token giao tiếp Machine-to-Machine giữa các service backend với scopes giới hạn",
    descriptionEn: "Machine-to-Machine token between backend microservices with fine-grained scopes",
    token:
      "eyJhbGciOiJIUzUxMiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJhdXRoLXNlcnZpY2UiLCJzdWIiOiJzZXJ2aWNlLXBheW1lbnQtZ2F0ZXdheSIsImF1ZCI6WyJvcmRlcnMtc2VydmljZSIsImludmVudG9yeS1zZXJ2aWNlIl0sInNjb3BlcyI6WyJwYXltZW50czpjcmVhdGUiLCJwYXltZW50czpyZWZ1bmQiLCJhdWRpdDpsb2ciXSwiaWF0IjoxNzU5Mjc2ODAwLCJleHAiOjE4NTQwMDAwMDB9.dummy_hmac_sha512_signature_sample_value_for_testing",
    secret: "internal-cluster-shared-secret",
  },
];

