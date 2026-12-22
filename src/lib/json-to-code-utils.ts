// quicktype-core is ~600 KB gzipped, so it is loaded with a dynamic import the first time a conversion runs.

export type TargetLanguageId = "typescript" | "csharp" | "java" | "dart";

export interface TypeScriptOptions {
  useTypeAlias: boolean; // true = type, false = interface
  allOptional: boolean;
  camelCaseProperties: boolean; // true = camelCase (orderId), false = original (order_id)
}

export interface CSharpOptions {
  type: "class" | "record";
  namespace: string;
  pascalCaseProperties: boolean; // true = PascalCase (OrderId), false = original (order_id)
}

export interface JavaOptions {
  useLombok: boolean;
  justTypes: boolean;
  package: string;
}

export interface DartOptions {
  justTypes: boolean; // true = no fromJson/toJson, false = with helpers
}

export interface JsonToCodeOptions {
  targetLanguage: TargetLanguageId;
  typeName: string;
  typescript: TypeScriptOptions;
  csharp: CSharpOptions;
  java: JavaOptions;
  dart: DartOptions;
}

export const DEFAULT_CONVERTER_OPTIONS: JsonToCodeOptions = {
  targetLanguage: "typescript",
  typeName: "Root",
  typescript: {
    useTypeAlias: false,
    allOptional: false,
    camelCaseProperties: true,
  },
  csharp: {
    type: "class",
    namespace: "Verdbench.Models",
    pascalCaseProperties: true,
  },
  java: {
    useLombok: true,
    justTypes: true,
    package: "com.verdbench.models",
  },
  dart: {
    justTypes: false,
  },
};

export interface ConversionResult {
  code: string;
  error?: string;
  linesCount: number;
  charCount: number;
}

/**
 * Validates whether string is valid JSON
 */
export function validateJson(raw: string): { isValid: boolean; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { isValid: false, error: "Dữ liệu JSON đang để trống." };
  }
  try {
    JSON.parse(trimmed);
    return { isValid: true };
  } catch (err) {
    return {
      isValid: false,
      error: err instanceof Error ? err.message : "Cú pháp JSON không hợp lệ.",
    };
  }
}

/**
 * Ensures all property declarations in TypeScript interfaces/types are optional (?)
 */
export function makeTypeScriptPropertiesOptional(tsCode: string): string {
  return tsCode
    .split("\n")
    .map((line) => {
      // Matches: indentation + optional readonly + (identifier or "quoted") + whitespace + ":"
      const propRegex = /^(\s*(?:readonly\s+)?(?:[a-zA-Z_$][a-zA-Z0-9_$]*|"[^"\r\n]+"|'[^'\r\n]+'))(\s*:\s*.*)$/;
      if (propRegex.test(line)) {
        if (!/^(\s*(?:readonly\s+)?[^:]*\?)/.test(line)) {
          return line.replace(propRegex, "$1?$2");
        }
      }
      return line;
    })
    .join("\n");
}

/** quicktype types a field that is only ever null as `null`, and sorts unions alphabetically (`null | string`). */
function tidyTypeScriptNulls(code: string): string {
  let out = code.replace(/(: +)null((?:\[\])*);$/gm, "$1unknown$2; // only null in the sample");
  const nullFirst = /\bnull \| ((?:[\w$]+(?:<[^<>]*>)?|\{[^{}]*\}|\([^()]*\))(?:\[\])*)/g;
  for (let previous = ""; previous !== out; ) {
    previous = out;
    out = out.replace(nullFirst, "$1 | null");
  }
  return out;
}

/** Turns quicktype's Jackson output into plain annotated classes: no Converter.java, one @JsonProperty per field. */
function plainJacksonClasses(code: string): string {
  const all = code.split(/^(?=\/\/ \w+\.java$)/m);
  const classes = all.filter((file) => !file.startsWith("// Converter.java"));
  // A union with a date calls Converter.parseDateTimeString, so the converter has to stay then.
  const files = classes.some((file) => file.includes("Converter.")) ? all : classes;
  const kept = files.length === 1 ? files[0].replace(/^\/\/ \w+\.java\n+/, "") : files.join("");
  return kept
    .replace(/@lombok\.Getter\(onMethod_ = \{(@JsonProperty\(.*\))\}\)\n\s*@lombok\.Setter\(onMethod_ = \{.*\}\)/g, "$1")
    .trim();
}

/**
 * Core conversion function wrapping quicktype-core
 */
export async function convertJsonToCode(
  jsonString: string,
  options: JsonToCodeOptions
): Promise<ConversionResult> {
  const trimmed = jsonString.trim();
  if (!trimmed) {
    return {
      code: "",
      linesCount: 0,
      charCount: 0,
    };
  }

  // Validate JSON first
  try {
    JSON.parse(trimmed);
  } catch (err) {
    return {
      code: "",
      error: err instanceof Error ? err.message : "JSON syntax error",
      linesCount: 0,
      charCount: 0,
    };
  }

  const typeName = (options.typeName || "Root").trim().replace(/[^a-zA-Z0-9_]/g, "") || "Root";

  try {
    const { quicktype, InputData, jsonInputForTargetLanguage, CSharpTargetLanguage } = await import("quicktype-core");
    // System.Uri fails on "" or a relative path, which real APIs do return, so URLs stay strings in C#.
    class CSharpWithStringUrls extends CSharpTargetLanguage {
      override get stringTypeMapping() {
        return new Map([...super.stringTypeMapping].filter(([kind]) => kind !== "uri"));
      }
    }
    const lang = options.targetLanguage === "csharp" ? new CSharpWithStringUrls() : options.targetLanguage;
    const jsonInput = jsonInputForTargetLanguage(lang);
    await jsonInput.addSource({
      name: typeName,
      samples: [trimmed],
    });

    const inputData = new InputData();
    inputData.addInput(jsonInput);

    const rendererOptions: Record<string, string> = {};

    if (options.targetLanguage === "typescript") {
      rendererOptions["just-types"] = "true";
      rendererOptions["prefer-types"] = options.typescript.useTypeAlias ? "true" : "false";
      rendererOptions["nice-property-names"] = options.typescript.camelCaseProperties ? "true" : "false";
      rendererOptions["acronym-style"] = "camel"; // the default turns orderId into orderID, a name the JSON does not have
    } else if (options.targetLanguage === "csharp") {
      rendererOptions["framework"] = "SystemTextJson";
      rendererOptions["features"] = "attributes-only";
      rendererOptions["csharp-version"] = "8"; // nullable reference types: string?
      rendererOptions["type"] = options.csharp.type;
      rendererOptions["keep-property-name"] = options.csharp.pascalCaseProperties ? "false" : "true";
      if (options.csharp.namespace.trim()) {
        rendererOptions["namespace"] = options.csharp.namespace.trim();
      }
    } else if (options.targetLanguage === "java") {
      rendererOptions["lombok"] = options.java.useLombok ? "true" : "false";
      // quicktype drops @JsonProperty together with the converter, so always ask for both and strip the converter below.
      rendererOptions["just-types"] = "false";
      if (options.java.package.trim()) {
        rendererOptions["package"] = options.java.package.trim();
      }
    } else if (options.targetLanguage === "dart") {
      rendererOptions["null-safety"] = "true";
      rendererOptions["just-types"] = options.dart.justTypes ? "true" : "false";
    }

    const result = await quicktype({
      inputData,
      lang,
      rendererOptions,
      // JSON.parse returns date strings, never Date objects.
      inferDateTimes: options.targetLanguage !== "typescript",
    });

    let code = result.lines.join("\n").trim();

    if (options.targetLanguage === "typescript") {
      code = tidyTypeScriptNulls(code);
    } else if (options.targetLanguage === "java" && options.java.justTypes) {
      code = plainJacksonClasses(code);
    } else if (options.targetLanguage === "csharp") {
      // "annotations" allows string? in projects that have not enabled nullable, without adding warnings.
      code = `#nullable enable annotations\n\n${code.replace(/\bpublic object (?=\w+ \{ get;)/g, "public object? ")}`;
    }

    // Post-process: ensure all fields get ? in TypeScript when allOptional is enabled
    if (options.targetLanguage === "typescript" && options.typescript.allOptional) {
      code = makeTypeScriptPropertiesOptional(code);
    }

    const linesCount = code ? code.split("\n").length : 0;
    const charCount = code.length;

    return {
      code,
      linesCount,
      charCount,
    };
  } catch (err) {
    return {
      code: "",
      error: err instanceof Error ? err.message : String(err),
      linesCount: 0,
      charCount: 0,
    };
  }
}

/**
 * File extension by target language
 */
export function getLanguageFileExtension(lang: TargetLanguageId): string {
  switch (lang) {
    case "typescript":
      return ".ts";
    case "csharp":
      return ".cs";
    case "java":
      return ".java";
    case "dart":
      return ".dart";
  }
}

export function getLanguageDisplayName(lang: TargetLanguageId): string {
  switch (lang) {
    case "typescript":
      return "TypeScript";
    case "csharp":
      return "C# (.NET)";
    case "java":
      return "Java";
    case "dart":
      return "Dart (Flutter)";
  }
}

/**
 * Sample Presets for quick developer testing
 */
export interface JsonCodePreset {
  id: string;
  nameVi: string;
  nameEn: string;
  typeName: string;
  json: string;
}

export const JSON_CODE_PRESETS: JsonCodePreset[] = [
  {
    id: "ecommerce-order",
    nameVi: "Đơn hàng Thương mại điện tử",
    nameEn: "E-Commerce Order",
    typeName: "OrderResponse",
    json: JSON.stringify(
      {
        order_id: "ORD-94821",
        created_at: "2026-10-01T08:30:00Z",
        customer: {
          id: 4821,
          name: "Lê Nguyễn An Ninh",
          email: "an.ninh@example.com",
          is_vip: true,
        },
        items: [
          {
            sku: "TECH-KB-01",
            title: "Bàn phím cơ không dây Custom 75%",
            quantity: 1,
            unit_price: 2450000,
            discount: 0.1,
          },
          {
            sku: "TECH-MS-02",
            title: "Chuột Gaming công thái học siêu nhẹ",
            quantity: 2,
            unit_price: 1290000,
            discount: null,
          },
        ],
        shipping_address: {
          street: "Số 123 Đường Công Nghệ",
          district: "Quận 1",
          city: "TP. Hồ Chí Minh",
          postal_code: "700000",
          country: "VN",
        },
        payment: {
          method: "momo_qr",
          is_paid: true,
          transaction_id: "TX-77889900",
          amount: 4757000,
        },
        tags: ["urgent", "fragile", "gift-wrapped"],
      },
      null,
      2
    ),
  },
  {
    id: "user-profile",
    nameVi: "Thông tin Người dùng & Quyền hạn",
    nameEn: "User Profile & Roles",
    typeName: "UserProfile",
    json: JSON.stringify(
      {
        user_id: "usr_7a8b9c",
        username: "anninh_dev",
        profile: {
          display_name: "An Ninh Lê",
          avatar_url: "https://avatar.verdbench.ninhhub.id.vn/u/7a8b9c.png",
          bio: "Fullstack Software Engineer building developer tools.",
          social: {
            email: "an.ninh@example.com",
            twitter: "@anninhle",
            website: "https://verdbench.ninhhub.id.vn",
          },
        },
        roles: ["administrator", "maintainer", "creator"],
        security: {
          two_factor_enabled: true,
          last_login_ip: "14.161.34.88",
          password_changed_at: 1759276800,
        },
        quota: {
          api_calls_today: 1420,
          limit_per_day: 10000,
          is_unlimited: false,
        },
      },
      null,
      2
    ),
  },
  {
    id: "api-paginated",
    nameVi: "API Response phân trang",
    nameEn: "Paginated API Response",
    typeName: "ApiResponse",
    json: JSON.stringify(
      {
        status: "success",
        code: 200,
        meta: {
          current_page: 1,
          per_page: 10,
          total_items: 45,
          total_pages: 5,
          has_more: true,
        },
        data: [
          {
            id: 101,
            title: "Next.js 16 App Router Tutorial",
            slug: "nextjs-16-app-router-guide",
            published: true,
            views: 12500,
            rating: 4.95,
          },
          {
            id: 102,
            title: "TypeScript 5.8 Best Practices",
            slug: "typescript-5-8-best-practices",
            published: true,
            views: 8900,
            rating: 4.88,
          },
        ],
      },
      null,
      2
    ),
  },
];
