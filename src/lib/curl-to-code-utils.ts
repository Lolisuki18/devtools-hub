/**
 * Verdbench - cURL to Code Converter Utility
 * 100% Client-side parser and multi-language generator.
 */

export type CurlTargetLanguage =
  | "javascript-fetch"
  | "javascript-axios"
  | "csharp-httpclient"
  | "dart-dio"
  | "python-requests";

export interface ParsedCurl {
  raw: string;
  isValid: boolean;
  error?: string;
  errorVi?: string;
  errorEn?: string;
  method: string;
  url: string;
  origin: string;
  pathname: string;
  queryParams: Array<{ key: string; value: string }>;
  headers: Record<string, string>;
  auth?: {
    type: "bearer" | "basic" | "custom";
    raw: string;
    username?: string;
    password?: string;
    token?: string;
  };
  contentType?: string;
  body?: string;
  isJsonBody: boolean;
  jsonBody?: unknown;
  formData?: Array<{ key: string; value: string; isFile: boolean }>;
  cookies?: Record<string, string>;
  insecure?: boolean;
}

export interface CurlCodePreset {
  id: string;
  nameVi: string;
  nameEn: string;
  descriptionVi: string;
  descriptionEn: string;
  curl: string;
}

/**
 * Shell-safe tokenizes raw cURL command into arguments array
 */
export function tokenizeCurlCommand(command: string): string[] {
  // Normalize Windows CMD ^ and Bash \ line continuations
  let normalized = command
    .replace(/\\\r?\n/g, " ")
    .replace(/\^\r?\n/g, " ")
    .trim();

  // Strip leading prompt characters ($ or #)
  if (normalized.startsWith("$") || normalized.startsWith("#")) {
    normalized = normalized.slice(1).trim();
  }

  const tokens: string[] = [];
  let current = "";
  let inSingleQuote = false;
  let inDoubleQuote = false;
  let inAnsiCQuote = false;
  let escaped = false;

  for (let i = 0; i < normalized.length; i++) {
    const char = normalized[i];

    if (escaped) {
      current += char;
      escaped = false;
      continue;
    }

    if (char === "\\" && !inSingleQuote) {
      escaped = true;
      continue;
    }

    // Check for ANSI-C quoting: $'...'
    if (char === "$" && normalized[i + 1] === "'" && !inSingleQuote && !inDoubleQuote) {
      inAnsiCQuote = true;
      i++; // skip '
      continue;
    }

    if (inAnsiCQuote) {
      if (char === "'") {
        inAnsiCQuote = false;
      } else if (char === "\\") {
        i++;
        const nextChar = normalized[i];
        if (nextChar === "n") current += "\n";
        else if (nextChar === "r") current += "\r";
        else if (nextChar === "t") current += "\t";
        else if (nextChar === "'") current += "'";
        else if (nextChar === '"') current += '"';
        else if (nextChar === "\\") current += "\\";
        else current += nextChar;
      } else {
        current += char;
      }
      continue;
    }

    if (char === "'" && !inDoubleQuote) {
      inSingleQuote = !inSingleQuote;
      continue;
    }

    if (char === '"' && !inSingleQuote) {
      inDoubleQuote = !inDoubleQuote;
      continue;
    }

    if (/\s/.test(char) && !inSingleQuote && !inDoubleQuote) {
      if (current.length > 0) {
        tokens.push(current);
        current = "";
      }
    } else {
      current += char;
    }
  }

  if (current.length > 0) {
    tokens.push(current);
  }

  return tokens;
}

/**
 * Parses raw cURL command into structured object
 */
export function parseCurl(command: string, lang: "vi" | "en" = "en"): ParsedCurl {
  const isVi = lang === "vi";
  const trimmed = command.trim();
  if (!trimmed) {
    const errorVi = "Lệnh cURL đang để trống.";
    const errorEn = "cURL command is empty.";
    return {
      raw: "",
      isValid: false,
      error: isVi ? errorVi : errorEn,
      errorVi,
      errorEn,
      method: "GET",
      url: "",
      origin: "",
      pathname: "",
      queryParams: [],
      headers: {},
      isJsonBody: false,
    };
  }

  const tokens = tokenizeCurlCommand(trimmed);
  if (tokens.length === 0 || (!tokens[0].toLowerCase().includes("curl") && !tokens.some((t) => t.startsWith("http")))) {
    const errorVi = "Không nhận diện được lệnh cURL. Lệnh cần bắt đầu bằng 'curl' hoặc chứa URL hợp lệ.";
    const errorEn = "Unrecognized cURL command. Must start with 'curl' or contain a valid URL.";
    return {
      raw: command,
      isValid: false,
      error: isVi ? errorVi : errorEn,
      errorVi,
      errorEn,
      method: "GET",
      url: "",
      origin: "",
      pathname: "",
      queryParams: [],
      headers: {},
      isJsonBody: false,
    };
  }

  let method: string | undefined;
  let url = "";
  const headers: Record<string, string> = {};
  const cookies: Record<string, string> = {};
  const bodyParts: string[] = [];
  const formData: Array<{ key: string; value: string; isFile: boolean }> = [];
  let insecure = false;
  let isGetWithData = false;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];

    if (token === "curl") {
      continue;
    }

    // Method: -X, --request
    if (token === "-X" || token === "--request") {
      if (i + 1 < tokens.length) {
        method = tokens[++i].toUpperCase();
      }
      continue;
    }

    // Headers: -H, --header
    if (token === "-H" || token === "--header") {
      if (i + 1 < tokens.length) {
        const headerStr = tokens[++i];
        const colonIdx = headerStr.indexOf(":");
        if (colonIdx > 0) {
          const key = headerStr.slice(0, colonIdx).trim();
          const val = headerStr.slice(colonIdx + 1).trim();
          headers[key] = val;
        }
      }
      continue;
    }

    // Data / Body: -d, --data, --data-raw, --data-binary, --data-ascii
    if (
      token === "-d" ||
      token === "--data" ||
      token === "--data-raw" ||
      token === "--data-binary" ||
      token === "--data-ascii"
    ) {
      if (i + 1 < tokens.length) {
        bodyParts.push(tokens[++i]);
      }
      continue;
    }

    // URL Encoded data: --data-urlencode
    if (token === "--data-urlencode") {
      if (i + 1 < tokens.length) {
        bodyParts.push(tokens[++i]);
      }
      continue;
    }

    // Basic Auth: -u, --user
    if (token === "-u" || token === "--user") {
      if (i + 1 < tokens.length) {
        const userPass = tokens[++i];
        if (typeof window !== "undefined") {
          try {
            headers["Authorization"] = `Basic ${btoa(userPass)}`;
          } catch {
            headers["Authorization"] = `Basic ${userPass}`;
          }
        } else {
          headers["Authorization"] = `Basic ${Buffer.from(userPass).toString("base64")}`;
        }
      }
      continue;
    }

    // User Agent: -A, --user-agent
    if (token === "-A" || token === "--user-agent") {
      if (i + 1 < tokens.length) {
        headers["User-Agent"] = tokens[++i];
      }
      continue;
    }

    // Cookie: -b, --cookie
    if (token === "-b" || token === "--cookie") {
      if (i + 1 < tokens.length) {
        const cookieStr = tokens[++i];
        headers["Cookie"] = cookieStr;
        cookieStr.split(";").forEach((pair) => {
          const [k, ...v] = pair.split("=");
          if (k) cookies[k.trim()] = v.join("=").trim();
        });
      }
      continue;
    }

    // Form: -F, --form
    if (token === "-F" || token === "--form") {
      if (i + 1 < tokens.length) {
        const formStr = tokens[++i];
        const eqIdx = formStr.indexOf("=");
        if (eqIdx > 0) {
          const k = formStr.slice(0, eqIdx).trim();
          const v = formStr.slice(eqIdx + 1).trim();
          const isFile = v.startsWith("@");
          formData.push({ key: k, value: isFile ? v.slice(1) : v, isFile });
        }
      }
      continue;
    }

    // Flags
    if (token === "-k" || token === "--insecure") {
      insecure = true;
      continue;
    }

    if (token === "-G" || token === "--get") {
      isGetWithData = true;
      continue;
    }

    // URL flag --url
    if (token === "--url") {
      if (i + 1 < tokens.length) {
        url = tokens[++i];
      }
      continue;
    }

    // Unflagged URL candidate
    if (!token.startsWith("-") && !url) {
      if (token.startsWith("http://") || token.startsWith("https://") || token.includes("/")) {
        url = token;
      }
    }
  }

  // Handle body
  let body = bodyParts.length > 0 ? bodyParts.join("&") : undefined;

  // Determine default method if not explicitly passed
  if (!method) {
    if (formData.length > 0 || body !== undefined) {
      method = isGetWithData ? "GET" : "POST";
    } else {
      method = "GET";
    }
  }

  // Handle -G where body becomes query params
  if (isGetWithData && body) {
    const separator = url.includes("?") ? "&" : "?";
    url += separator + body;
    body = undefined;
  }

  if (!url) {
    const errorVi = "Không tìm thấy URL hợp lệ trong lệnh cURL.";
    const errorEn = "No valid URL found in cURL command.";
    return {
      raw: command,
      isValid: false,
      error: isVi ? errorVi : errorEn,
      errorVi,
      errorEn,
      method: method || "GET",
      url: "",
      origin: "",
      pathname: "",
      queryParams: [],
      headers,
      isJsonBody: false,
    };
  }

  // Auto add protocol if missing
  let parsedUrlObj: URL | undefined;
  try {
    const urlToParse = url.startsWith("http://") || url.startsWith("https://") ? url : `https://${url}`;
    parsedUrlObj = new URL(urlToParse);
  } catch {
    // If URL parsing fails, extract basic segments manually
  }

  const queryParams: Array<{ key: string; value: string }> = [];
  if (parsedUrlObj) {
    parsedUrlObj.searchParams.forEach((value, key) => {
      queryParams.push({ key, value });
    });
  }

  // Detect Content-Type & Auth
  let contentType: string | undefined;
  Object.keys(headers).forEach((h) => {
    if (h.toLowerCase() === "content-type") {
      contentType = headers[h];
    }
  });

  if (!contentType) {
    if (formData.length > 0) {
      contentType = "multipart/form-data";
    } else if (body && (body.trim().startsWith("{") || body.trim().startsWith("["))) {
      contentType = "application/json";
      headers["Content-Type"] = "application/json";
    }
  }

  // Check if body is JSON
  let isJsonBody = false;
  let jsonBody: unknown = undefined;
  if (body) {
    try {
      jsonBody = JSON.parse(body);
      isJsonBody = true;
    } catch {
      isJsonBody = false;
    }
  }

  // Detect Authorization
  let auth: ParsedCurl["auth"] = undefined;
  const authHeader = headers["Authorization"] || headers["authorization"];
  if (authHeader) {
    if (authHeader.startsWith("Bearer ")) {
      auth = {
        type: "bearer",
        raw: authHeader,
        token: authHeader.slice(7).trim(),
      };
    } else if (authHeader.startsWith("Basic ")) {
      auth = {
        type: "basic",
        raw: authHeader,
      };
    } else {
      auth = {
        type: "custom",
        raw: authHeader,
      };
    }
  }

  return {
    raw: command,
    isValid: true,
    method,
    url,
    origin: parsedUrlObj ? parsedUrlObj.origin : "",
    pathname: parsedUrlObj ? parsedUrlObj.pathname : url,
    queryParams,
    headers,
    auth,
    contentType,
    body,
    isJsonBody,
    jsonBody,
    formData: formData.length > 0 ? formData : undefined,
    cookies: Object.keys(cookies).length > 0 ? cookies : undefined,
    insecure,
  };
}

/**
 * Format raw cURL into clean multiline string with backslashes
 */
export function formatCurlCommand(parsed: ParsedCurl): string {
  const parts: string[] = ["curl"];

  // Method
  if (parsed.method !== "GET" || parsed.body) {
    parts.push(`-X ${parsed.method}`);
  }

  // URL
  parts.push(`"${parsed.url}"`);

  // Headers
  Object.entries(parsed.headers).forEach(([k, v]) => {
    parts.push(`-H "${k}: ${v.replace(/"/g, '\\"')}"`);
  });

  // Body
  if (parsed.body) {
    if (parsed.isJsonBody) {
      try {
        const pretty = JSON.stringify(parsed.jsonBody, null, 2);
        parts.push(`--data-raw '${pretty}'`);
      } catch {
        parts.push(`--data-raw '${parsed.body}'`);
      }
    } else {
      parts.push(`--data-raw '${parsed.body}'`);
    }
  }

  // FormData
  if (parsed.formData) {
    parsed.formData.forEach((f) => {
      parts.push(`-F "${f.key}=${f.isFile ? "@" : ""}${f.value}"`);
    });
  }

  if (parsed.insecure) {
    parts.push("-k");
  }

  return parts.join(" \\\n  ");
}

/* ========================================================================= */
/* CODE GENERATORS                                                           */
/* ========================================================================= */

/**
 * 1. JavaScript / TypeScript Native Fetch
 */
export function generateFetchCode(parsed: ParsedCurl): string {
  const { method, url, headers, body, isJsonBody } = parsed;
  const hasHeaders = Object.keys(headers).length > 0;
  const hasBody = Boolean(body && method !== "GET" && method !== "HEAD");

  const lines: string[] = [];
  lines.push("// Native Fetch API (Browser & Node.js 18+)");
  lines.push("async function sendRequest() {");
  lines.push(`  const url = "${url}";`);
  lines.push("");
  lines.push("  const options: RequestInit = {");
  lines.push(`    method: "${method}",`);

  if (hasHeaders) {
    lines.push("    headers: {");
    Object.entries(headers).forEach(([k, v]) => {
      lines.push(`      "${k}": "${v.replace(/"/g, '\\"')}",`);
    });
    lines.push("    },");
  }

  if (hasBody) {
    if (isJsonBody) {
      lines.push(`    body: JSON.stringify(${JSON.stringify(parsed.jsonBody, null, 6).trim()}),`);
    } else {
      lines.push(`    body: ${JSON.stringify(body)},`);
    }
  }

  lines.push("  };");
  lines.push("");
  lines.push("  try {");
  lines.push("    const response = await fetch(url, options);");
  lines.push("    if (!response.ok) {");
  lines.push("      throw new Error(`HTTP error! status: ${response.status}`);");
  lines.push("    }");
  lines.push("    const data = await response.json();");
  lines.push("    console.log('Success:', data);");
  lines.push("    return data;");
  lines.push("  } catch (error) {");
  lines.push("    console.error('Request failed:', error);");
  lines.push("    throw error;");
  lines.push("  }");
  lines.push("}");
  lines.push("");
  lines.push("sendRequest();");

  return lines.join("\n");
}

/**
 * 2. JavaScript / TypeScript Axios
 */
export function generateAxiosCode(parsed: ParsedCurl): string {
  const { method, url, headers, body, isJsonBody } = parsed;
  const hasHeaders = Object.keys(headers).length > 0;
  const hasBody = Boolean(body && method !== "GET" && method !== "HEAD");

  const lines: string[] = [];
  lines.push("import axios, { type AxiosRequestConfig } from 'axios';");
  lines.push("");
  lines.push("async function executeApiCall() {");
  lines.push("  const config: AxiosRequestConfig = {");
  lines.push(`    method: '${method.toLowerCase()}',`);
  lines.push(`    url: '${url}',`);

  if (hasHeaders) {
    lines.push("    headers: {");
    Object.entries(headers).forEach(([k, v]) => {
      lines.push(`      '${k}': '${v.replace(/'/g, "\\'")}',`);
    });
    lines.push("    },");
  }

  if (hasBody) {
    if (isJsonBody) {
      lines.push(`    data: ${JSON.stringify(parsed.jsonBody, null, 6).trim()},`);
    } else {
      lines.push(`    data: ${JSON.stringify(body)},`);
    }
  }

  lines.push("  };");
  lines.push("");
  lines.push("  try {");
  lines.push("    const response = await axios.request(config);");
  lines.push("    console.log('Response:', response.data);");
  lines.push("    return response.data;");
  lines.push("  } catch (error) {");
  lines.push("    if (axios.isAxiosError(error)) {");
  lines.push("      console.error('API Error:', error.response?.data || error.message);");
  lines.push("    } else {");
  lines.push("      console.error('Unexpected error:', error);");
  lines.push("    }");
  lines.push("    throw error;");
  lines.push("  }");
  lines.push("}");
  lines.push("");
  lines.push("executeApiCall();");

  return lines.join("\n");
}

/**
 * 3. C# (.NET) HttpClient
 */
export function generateCSharpCode(parsed: ParsedCurl): string {
  const { method, url, headers, body, isJsonBody, contentType } = parsed;
  const hasBody = Boolean(body && method !== "GET" && method !== "HEAD");

  const lines: string[] = [];
  lines.push("using System;");
  lines.push("using System.Net.Http;");
  lines.push("using System.Text;");
  lines.push("using System.Threading.Tasks;");
  lines.push("");
  lines.push("namespace Verdbench.ApiClient");
  lines.push("{");
  lines.push("    public class Program");
  lines.push("    {");
  lines.push("        public static async Task Main(string[] args)");
  lines.push("        {");
  lines.push("            using var client = new HttpClient();");
  lines.push("");
  lines.push(`            using var request = new HttpRequestMessage(HttpMethod.${getHttpMethodIdentifier(method)}, "${url}");`);
  lines.push("");

  // Headers (excluding Content-Type which belongs on content)
  Object.entries(headers).forEach(([k, v]) => {
    if (k.toLowerCase() === "content-type") return;
    lines.push(`            request.Headers.TryAddWithoutValidation("${k}", "${v.replace(/"/g, '\\"')}");`);
  });

  if (hasBody) {
    lines.push("");
    const mediaType = isJsonBody ? "application/json" : contentType || "text/plain";
    if (isJsonBody) {
      const escapedJson = JSON.stringify(parsed.jsonBody).replace(/"/g, '""');
      lines.push(`            request.Content = new StringContent(@"${escapedJson}", Encoding.UTF8, "${mediaType}");`);
    } else {
      const escapedRaw = (body || "").replace(/"/g, '""');
      lines.push(`            request.Content = new StringContent(@"${escapedRaw}", Encoding.UTF8, "${mediaType}");`);
    }
  }

  lines.push("");
  lines.push("            try");
  lines.push("            {");
  lines.push("                using var response = await client.SendAsync(request);");
  lines.push("                response.EnsureSuccessStatusCode();");
  lines.push("                string responseBody = await response.Content.ReadAsStringAsync();");
  lines.push("                Console.WriteLine(responseBody);");
  lines.push("            }");
  lines.push("            catch (HttpRequestException ex)");
  lines.push("            {");
  lines.push('                Console.WriteLine($"Request error: {ex.Message}");');
  lines.push("            }");
  lines.push("        }");
  lines.push("    }");
  lines.push("}");

  return lines.join("\n");
}

function getHttpMethodIdentifier(method: string): string {
  const m = method.toUpperCase();
  if (m === "GET") return "Get";
  if (m === "POST") return "Post";
  if (m === "PUT") return "Put";
  if (m === "DELETE") return "Delete";
  if (m === "PATCH") return "Patch";
  if (m === "HEAD") return "Head";
  if (m === "OPTIONS") return "Options";
  return `new HttpMethod("${m}")`;
}

/**
 * 4. Dart / Flutter (Dio)
 */
export function generateDartDioCode(parsed: ParsedCurl): string {
  const { method, url, headers, body, isJsonBody } = parsed;
  const hasHeaders = Object.keys(headers).length > 0;
  const hasBody = Boolean(body && method !== "GET" && method !== "HEAD");

  const lines: string[] = [];
  lines.push("// Add dio dependency: flutter pub add dio");
  lines.push("import 'package:dio/dio.dart';");
  lines.push("");
  lines.push("Future<void> sendRequest() async {");
  lines.push("  final dio = Dio();");
  lines.push("");
  lines.push("  try {");
  lines.push("    final response = await dio.request(");
  lines.push(`      '${url}',`);

  if (hasBody) {
    if (isJsonBody) {
      lines.push(`      data: ${formatDartMap(parsed.jsonBody, 6).trim()},`);
    } else {
      lines.push(`      data: '${(body || "").replace(/'/g, "\\'")}',`);
    }
  }

  lines.push("      options: Options(");
  lines.push(`        method: '${method}',`);

  if (hasHeaders) {
    lines.push("        headers: {");
    Object.entries(headers).forEach(([k, v]) => {
      lines.push(`          '${k}': '${v.replace(/'/g, "\\'")}',`);
    });
    lines.push("        },");
  }

  lines.push("      ),");
  lines.push("    );");
  lines.push("");
  lines.push("    print('Status: ${response.statusCode}');");
  lines.push("    print('Data: ${response.data}');");
  lines.push("  } on DioException catch (e) {");
  lines.push("    print('Dio error: ${e.response?.statusCode} - ${e.message}');");
  lines.push("  } catch (e) {");
  lines.push("    print('Unexpected error: $e');");
  lines.push("  }");
  lines.push("}");
  lines.push("");
  lines.push("void main() => sendRequest();");

  return lines.join("\n");
}

function formatDartMap(obj: unknown, indent = 2): string {
  return JSON.stringify(obj, null, 2)
    .split("\n")
    .map((l) => " ".repeat(indent) + l)
    .join("\n");
}

/**
 * 5. Python (Requests)
 */
export function generatePythonRequestsCode(parsed: ParsedCurl): string {
  const { method, url, headers, body, isJsonBody } = parsed;
  const hasHeaders = Object.keys(headers).length > 0;
  const hasBody = Boolean(body && method !== "GET" && method !== "HEAD");

  const lines: string[] = [];
  lines.push("# pip install requests");
  lines.push("import requests");
  lines.push("");
  lines.push(`url = "${url}"`);
  lines.push("");

  if (hasHeaders) {
    lines.push("headers = {");
    Object.entries(headers).forEach(([k, v]) => {
      lines.push(`    "${k}": "${v.replace(/"/g, '\\"')}",`);
    });
    lines.push("}");
    lines.push("");
  }

  if (hasBody) {
    if (isJsonBody) {
      lines.push(`payload = ${formatPythonObject(parsed.jsonBody)}`);
    } else {
      lines.push(`payload = """${body}"""`);
    }
    lines.push("");
  }

  lines.push("try:");
  const args: string[] = [`"${method}"`, "url"];
  if (hasHeaders) args.push("headers=headers");
  if (hasBody) {
    if (isJsonBody) {
      args.push("json=payload");
    } else {
      args.push("data=payload");
    }
  }

  lines.push(`    response = requests.request(${args.join(", ")})`);
  lines.push("    response.raise_for_status()");
  lines.push("    print(response.json() if 'application/json' in response.headers.get('content-type', '') else response.text)");
  lines.push("except requests.exceptions.RequestException as e:");
  lines.push('    print(f"Request failed: {e}")');

  return lines.join("\n");
}

function formatPythonObject(obj: unknown): string {
  const jsonStr = JSON.stringify(obj, null, 4);
  // Convert JS boolean & null to Python True, False, None
  return jsonStr
    .replace(/: true/g, ": True")
    .replace(/: false/g, ": False")
    .replace(/: null/g, ": None");
}

/**
 * Master dispatcher for generating code based on target language
 */
export function generateCodeFromCurl(
  parsed: ParsedCurl,
  target: CurlTargetLanguage,
  lang: "vi" | "en" = "en"
): string {
  if (!parsed.isValid) {
    const isVi = lang === "vi";
    return isVi
      ? `// Lỗi phân tích cú pháp cURL:\n// ${parsed.errorVi || parsed.error || "Lệnh cURL không hợp lệ."}`
      : `// cURL parsing error:\n// ${parsed.errorEn || parsed.error || "Invalid cURL command."}`;
  }

  switch (target) {
    case "javascript-fetch":
      return generateFetchCode(parsed);
    case "javascript-axios":
      return generateAxiosCode(parsed);
    case "csharp-httpclient":
      return generateCSharpCode(parsed);
    case "dart-dio":
      return generateDartDioCode(parsed);
    case "python-requests":
      return generatePythonRequestsCode(parsed);
    default:
      return generateFetchCode(parsed);
  }
}

export function getTargetLanguageMetadata(target: CurlTargetLanguage): {
  id: CurlTargetLanguage;
  name: string;
  badge: string;
  filename: string;
  highlightLang: string;
} {
  switch (target) {
    case "javascript-fetch":
      return {
        id: "javascript-fetch",
        name: "Fetch API",
        badge: "JS / TS",
        filename: "api-fetch.ts",
        highlightLang: "typescript",
      };
    case "javascript-axios":
      return {
        id: "javascript-axios",
        name: "Axios",
        badge: "Axios",
        filename: "api-axios.ts",
        highlightLang: "typescript",
      };
    case "csharp-httpclient":
      return {
        id: "csharp-httpclient",
        name: "C# HttpClient",
        badge: ".NET",
        filename: "ApiClient.cs",
        highlightLang: "csharp",
      };
    case "dart-dio":
      return {
        id: "dart-dio",
        name: "Dart (Dio)",
        badge: "Flutter",
        filename: "api_client.dart",
        highlightLang: "dart",
      };
    case "python-requests":
      return {
        id: "python-requests",
        name: "Python Requests",
        badge: "Python",
        filename: "api_request.py",
        highlightLang: "python",
      };
  }
}

/* ========================================================================= */
/* SAMPLE PRESETS                                                            */
/* ========================================================================= */

export const CURL_PRESETS: CurlCodePreset[] = [
  {
    id: "post-json-auth",
    nameVi: "POST JSON với Bearer Token",
    nameEn: "POST JSON with Bearer Token",
    descriptionVi: "Tạo đơn hàng mới với xác thực JWT và payload JSON",
    descriptionEn: "Create new order with JWT authentication and JSON payload",
    curl: `curl -X POST "https://api.verdbench.ninhhub.id.vn/v1/orders" \\
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30.signature" \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json" \\
  --data-raw '{
    "order_id": "ORD-2026-9812",
    "customer": {
      "name": "Alex Mercer",
      "email": "alex.mercer@verdbench.ninhhub.id.vn"
    },
    "items": [
      { "sku": "TOOL-PRO", "qty": 1, "price": 49.99 },
      { "sku": "DEV-PASS", "qty": 2, "price": 19.50 }
    ],
    "is_priority": true
  }'`,
  },
  {
    id: "get-headers-query",
    nameVi: "GET với Headers & Query Params",
    nameEn: "GET with Headers & Query Params",
    descriptionVi: "Tìm kiếm người dùng và phân trang qua GitHub API",
    descriptionEn: "Search users and paginate via GitHub REST API",
    curl: `curl -X GET "https://api.github.com/search/users?q=location:vietnam+followers:%3E100&page=1&per_page=10" \\
  -H "Accept: application/vnd.github.v3+json" \\
  -H "User-Agent: Verdbench-Client/1.0" \\
  -H "X-GitHub-Api-Version: 2022-11-28"`,
  },
  {
    id: "multipart-form-upload",
    nameVi: "Multipart Form (Upload File)",
    nameEn: "Multipart Form (Upload File)",
    descriptionVi: "Upload file đính kèm kèm metadata dạng form-data",
    descriptionEn: "Upload avatar attachment with form metadata",
    curl: `curl -X POST "https://api.verdbench.ninhhub.id.vn/v1/users/avatar" \\
  -H "Authorization: Bearer secret-user-token" \\
  -F "user_id=usr_8829" \\
  -F "description=Profile photo update" \\
  -F "file=@avatar.png"`,
  },
  {
    id: "put-update-json",
    nameVi: "PUT Cập nhật với Custom Headers",
    nameEn: "PUT Update with Custom Headers",
    descriptionVi: "Cập nhật tài nguyên với ETag và API Key",
    descriptionEn: "Update resource with ETag and API Key",
    curl: `curl -X PUT "https://api.verdbench.ninhhub.id.vn/v1/settings/appearance" \\
  -H "X-Api-Key: df_live_992102910" \\
  -H "If-Match: \\"w/etag-version-4\\"" \\
  -H "Content-Type: application/json" \\
  --data-raw '{
    "theme": "emerald-dark",
    "telemetry": false,
    "editor": {
      "fontSize": 14,
      "tabSize": 2
    }
  }'`,
  },
];
