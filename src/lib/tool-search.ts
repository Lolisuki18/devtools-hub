import type { ToolId } from "./tools-registry";
import { removeAccents } from "./slug-maker-utils";

/**
 * Extra words people type when looking for a tool but that are not in its title or description
 * (synonyms, acronyms, the name of the thing it works on). Searched together with the title.
 */
export const TOOL_KEYWORDS: Partial<Record<ToolId, string[]>> = {
  "json-formatter": ["json", "beautify", "prettify", "minify", "validate", "lint"],
  "base64-url-encoder": ["base64", "url encode", "percent", "escape", "decode", "html entity"],
  "markdown-editor": ["md", "readme", "preview"],
  "regex-tester": ["regexp", "regular expression", "biểu thức chính quy", "pattern"],
  "text-diff-checker": ["compare", "so sánh", "diff", "difference"],
  "jwt-decoder": ["jwt", "token", "bearer", "jws", "auth"],
  "json-to-code": ["typescript", "c#", "go", "java", "class", "interface", "quicktype", "model"],
  "curl-to-code": ["fetch", "axios", "http request", "postman"],
  "uuid-hash-generator": ["guid", "ulid", "sha", "md5", "checksum", "random id"],
  "json-to-zod": ["schema", "validation", "zod", "yup"],
  "cron-visualizer": ["crontab", "schedule", "lịch"],
  "cron-generator": ["crontab", "schedule", "lịch"],
  "docker-to-compose": ["docker run", "compose", "container", "yaml"],
  "ef-core-to-sql": ["entity framework", "c#", "postgres", "ddl", "migration"],
  "sql-formatter": ["sql", "beautify", "prettify", "query", "mysql", "postgres"],
  "sql-explain-visualizer": ["explain", "query plan", "analyze", "postgres"],
  "password-generator": ["secret", "passphrase", "random", "mật khẩu"],
  "timestamp-converter": ["unix", "epoch", "date", "time", "iso 8601", "ngày giờ"],
  "image-base64": ["data uri", "base64", "ảnh"],
  "image-compressor": ["resize", "optimize", "webp", "jpeg", "nén ảnh"],
  "image-ocr": ["text from image", "scan", "tesseract", "chữ trong ảnh"],
  "qr-code-generator": ["qr", "barcode", "wifi", "mã qr"],
  "qr-code-reader": ["qr", "scan", "decode qr", "quét mã"],
  "hmac-generator": ["signature", "webhook", "sha256", "sign", "chữ ký", "mac"],
  "totp-generator": ["2fa", "otp", "authenticator", "mfa", "google authenticator", "xác thực hai lớp"],
  "base-converter": ["binary", "hex", "octal", "decimal", "bigint", "nhị phân", "thập lục phân", "radix", "twos complement"],
  "slug-maker": ["slugify", "permalink", "seo url", "url friendly", "bỏ dấu"],
  "text-stats": ["word count", "character count", "đếm từ", "đếm ký tự", "reading time", "sort lines", "unique lines", "dedupe"],
  "case-converter": ["camelcase", "snake_case", "kebab-case", "pascalcase", "uppercase", "lowercase", "đổi kiểu chữ"],
  "pem-decoder": ["certificate", "x509", "ssl", "tls", "csr", "public key", "chứng chỉ", "fingerprint"],
  "json-path-tester": ["jsonpath", "query", "jq", "xpath"],
  "json-schema-validator": ["ajv", "validate", "draft"],
  "json-diff": ["compare json", "so sánh json"],
  "data-format-converter": ["yaml", "toml", "json", "convert", "xml"],
  "csp-builder": ["content security policy", "header", "xss"],
  "contrast-checker": ["wcag", "accessibility", "a11y", "color", "màu"],
  "unit-converter": ["bytes", "kb", "mb", "gb", "rem", "px", "color", "hex"],
  "chmod-calculator": ["permission", "linux", "unix", "quyền tệp"],
  "http-reference": ["status code", "header", "mime", "404", "500"],
  "url-parser": ["query string", "uri", "parameters", "hostname"],
  "ai-tokenizer": ["gpt", "llm", "tokens", "openai", "claude"],
  "embeddings-similarity": ["vector", "cosine", "semantic", "nlp"],
  "pqc-playground": ["post quantum", "kyber", "dilithium", "ml-kem", "crypto"],
  "jwt-security-audit": ["jwt", "alg none", "audit", "security"],
};

/** Lowercase and accent-free, so "duong" finds "Đường" and "ma qr" finds "mã QR". */
export function normalizeSearch(text: string): string {
  return removeAccents(text).toLowerCase().trim();
}

/** True when every word of the query appears somewhere in the haystack (title, description, id or keywords). */
export function matchesQuery(query: string, parts: string[]): boolean {
  const q = normalizeSearch(query);
  if (!q) return true;
  const haystack = normalizeSearch(parts.join(" "));
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

/**
 * Ranks a command palette entry, 0 meaning no match: every word in the label beats every word in the keywords,
 * which beats a match that needs the description. `parts` is [label, description, ...keywords].
 */
export function searchScore(query: string, parts: string[]): number {
  const [label, description, ...keywords] = parts;
  if (matchesQuery(query, [label])) return 1;
  if (matchesQuery(query, [label, ...keywords])) return 0.8;
  return matchesQuery(query, [label, description, ...keywords]) ? 0.5 : 0;
}

export function toolSearchParts(id: ToolId, title: string, description: string): string[] {
  return [title, description, id, ...(TOOL_KEYWORDS[id] ?? [])];
}
