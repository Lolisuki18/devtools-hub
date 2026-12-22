export interface JsonToZodOptions {
  schemaName: string;
  allOptional: boolean;
  coerce: boolean;
}

export interface JsonToZodPreset {
  id: string;
  nameEn: string;
  nameVi: string;
  schemaName: string;
  json: string;
}

export interface GenerateSchemasResult {
  zod: string;
  yup: string;
  error?: string;
}

export const DEFAULT_OPTIONS: JsonToZodOptions = {
  schemaName: "userSchema",
  allOptional: false,
  coerce: false,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_RE = /^https?:\/\/[^\s$.?#].[^\s]*$/i;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?)?$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function formatKey(key: string): string {
  if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key)) {
    return key;
  }
  return JSON.stringify(key);
}

function toPascalCase(str: string): string {
  const cleaned = str.replace(/Schema$/i, "").replace(/[^a-zA-Z0-9]/g, " ");
  const words = cleaned.trim().split(/\s+/);
  if (!words.length || !words[0]) return "SchemaType";
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("");
}

type Kind = "string" | "number" | "boolean" | "array" | "object";

/** All the values seen at one place in the JSON, sorted by kind. Array elements are samples of the same place. */
function groupSamples(samples: unknown[]) {
  const byKind = new Map<Kind, unknown[]>();
  for (const value of samples) {
    if (value === null) continue;
    const kind = Array.isArray(value) ? "array" : (typeof value as Kind);
    byKind.set(kind, [...(byKind.get(kind) ?? []), value]);
  }
  return { byKind, hasNull: samples.includes(null) };
}

/** Each key with the values it takes, and whether some of the objects lack it. */
function objectFields(objects: Record<string, unknown>[]) {
  const values = new Map<string, unknown[]>();
  for (const object of objects) {
    for (const [key, value] of Object.entries(object)) {
      const seen = values.get(key);
      if (seen) seen.push(value);
      else values.set(key, [value]);
    }
  }
  return [...values].map(([key, seen]) => ({ key, seen, missing: seen.length < objects.length }));
}

type StringFormat = "date" | "email" | "url" | "uuid" | "plain";

function stringFormat(values: string[]): StringFormat {
  const all = (re: RegExp) => values.every((v) => re.test(v));
  if (all(EMAIL_RE)) return "email";
  if (all(URL_RE)) return "url";
  if (all(UUID_RE)) return "uuid";
  return all(ISO_DATE_RE) ? "date" : "plain";
}

function zodForKind(kind: Kind, values: unknown[], opts: JsonToZodOptions, indentLevel: number): string {
  const base = opts.coerce ? "z.coerce" : "z";
  switch (kind) {
    case "string": {
      const format = stringFormat(values as string[]);
      if (format === "plain") return `${base}.string()`;
      if (format === "date") return opts.coerce ? "z.coerce.date()" : "z.string().datetime()";
      return `${base}.string().${format}()`;
    }
    case "number":
    case "boolean":
      return `${base}.${kind}()`;
    case "array": {
      const elements = (values as unknown[][]).flat(1);
      return elements.length === 0 ? "z.array(z.unknown())" : `z.array(${generateZodValue(elements, opts, indentLevel)})`;
    }
    case "object": {
      const fields = objectFields(values as Record<string, unknown>[]);
      if (fields.length === 0) return "z.object({})";
      const innerIndent = "  ".repeat(indentLevel + 1);
      const lines = fields.map(({ key, seen, missing }) => {
        const optional = opts.allOptional || missing ? ".optional()" : "";
        return `${innerIndent}${formatKey(key)}: ${generateZodValue(seen, opts, indentLevel + 1)}${optional},`;
      });
      return `z.object({\n${lines.join("\n")}\n${"  ".repeat(indentLevel)}})`;
    }
  }
}

function generateZodValue(samples: unknown[], opts: JsonToZodOptions, indentLevel: number): string {
  const { byKind, hasNull } = groupSamples(samples);
  const types = [...byKind].map(([kind, values]) => zodForKind(kind, values, opts, indentLevel));
  if (types.length === 0) return "z.null()";
  const type = types.length === 1 ? types[0] : `z.union([${types.join(", ")}])`;
  return hasNull ? `${type}.nullable()` : type;
}

function yupForKind(kind: Kind, values: unknown[], opts: JsonToZodOptions, indentLevel: number): string {
  switch (kind) {
    case "string": {
      const format = stringFormat(values as string[]);
      if (format === "plain") return "yup.string()";
      return format === "date" ? "yup.date()" : `yup.string().${format}()`;
    }
    case "number":
    case "boolean":
      return `yup.${kind}()`;
    case "array": {
      const elements = (values as unknown[][]).flat(1);
      return elements.length === 0 ? "yup.array()" : `yup.array().of(${generateYupValue(elements, opts, indentLevel)})`;
    }
    case "object": {
      const fields = objectFields(values as Record<string, unknown>[]);
      if (fields.length === 0) return "yup.object({})";
      const innerIndent = "  ".repeat(indentLevel + 1);
      const lines = fields.map(({ key, seen, missing }) => `${innerIndent}${formatKey(key)}: ${generateYupValue(seen, opts, indentLevel + 1, missing)},`);
      return `yup.object({\n${lines.join("\n")}\n${"  ".repeat(indentLevel)}})`;
    }
  }
}

function generateYupValue(samples: unknown[], opts: JsonToZodOptions, indentLevel: number, missing = false): string {
  const { byKind, hasNull } = groupSamples(samples);
  const presence = opts.allOptional || missing ? "optional()" : "required()";
  if (byKind.size === 0) return `yup.mixed().nullable().${presence}`;
  // Yup has no union type: a field that takes several kinds of value is mixed().
  const [first] = byKind;
  const type = byKind.size === 1 ? yupForKind(first[0], first[1], opts, indentLevel) : "yup.mixed()";
  // In Yup required() also rejects null, so a nullable field that is always present is defined().
  return hasNull ? `${type}.nullable().${presence === "required()" ? "defined()" : presence}` : `${type}.${presence}`;
}

export function generateSchemas(
  rawJson: string,
  options: JsonToZodOptions = DEFAULT_OPTIONS
): GenerateSchemasResult {
  const trimmed = rawJson.trim();
  if (!trimmed) {
    return { zod: "", yup: "" };
  }

  try {
    const parsed = JSON.parse(trimmed);
    const sName = options.schemaName.trim() || "schema";
    const typeName = toPascalCase(sName);

    const zodBody = generateZodValue([parsed], options, 0);
    const zodCode = `import { z } from "zod";\n\nexport const ${sName} = ${zodBody};\n\nexport type ${typeName} = z.infer<typeof ${sName}>;\n`;

    const yupBody = generateYupValue([parsed], options, 0);
    const yupCode = `import * as yup from "yup";\n\nexport const ${sName} = ${yupBody};\n\nexport type ${typeName} = yup.InferType<typeof ${sName}>;\n`;

    return { zod: zodCode, yup: yupCode };
  } catch (err) {
    return {
      zod: "",
      yup: "",
      error: err instanceof Error ? err.message : "Invalid JSON input",
    };
  }
}

export const JSON_TO_ZOD_PRESETS: JsonToZodPreset[] = [
  {
    id: "user",
    nameEn: "User Profile",
    nameVi: "Hồ sơ người dùng",
    schemaName: "userSchema",
    json: JSON.stringify(
      {
        id: "123e4567-e89b-12d3-a456-426614174000",
        name: "John Doe",
        email: "john.doe@example.com",
        age: 28,
        isActive: true,
        website: "https://example.com",
        createdAt: "2024-01-15T08:30:00.000Z",
        roles: ["admin", "editor"],
        address: {
          street: "123 Main Street",
          city: "San Francisco",
          zipCode: "94101",
        },
      },
      null,
      2
    ),
  },
  {
    id: "product",
    nameEn: "E-Commerce Product",
    nameVi: "Sản phẩm thương mại",
    schemaName: "productSchema",
    json: JSON.stringify(
      {
        id: "prod_987654",
        title: "Mechanical Keyboard",
        price: 129.99,
        stock: 45,
        isFeatured: true,
        tags: ["electronics", "gaming", "keyboard"],
        dimensions: {
          length: 35.5,
          width: 12.8,
          height: 3.5,
          unit: "cm",
        },
      },
      null,
      2
    ),
  },
  {
    id: "api-response",
    nameEn: "API Response Envelope",
    nameVi: "Phản hồi API Envelope",
    schemaName: "apiResponseSchema",
    json: JSON.stringify(
      {
        success: true,
        statusCode: 200,
        message: "Data retrieved successfully",
        timestamp: "2024-05-20T14:22:10.000Z",
        pagination: {
          page: 1,
          limit: 20,
          total: 100,
          totalPages: 5,
        },
        data: [
          {
            id: 1,
            title: "Task 1",
            completed: false,
          },
        ],
      },
      null,
      2
    ),
  },
  {
    id: "address",
    nameEn: "Shipping Address",
    nameVi: "Địa chỉ giao hàng",
    schemaName: "addressSchema",
    json: JSON.stringify(
      {
        fullName: "Jane Smith",
        phoneNumber: "+1-555-0199",
        streetAddress: "742 Evergreen Terrace",
        apartment: "Suite 4B",
        city: "Springfield",
        state: "OR",
        postalCode: "97477",
        country: "US",
        isDefaultShipping: true,
      },
      null,
      2
    ),
  },
];
