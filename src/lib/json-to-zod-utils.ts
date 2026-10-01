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

function generateZodValue(val: unknown, opts: JsonToZodOptions, indentLevel: number): string {
  const indent = "  ".repeat(indentLevel);
  const innerIndent = "  ".repeat(indentLevel + 1);

  if (val === null) {
    return "z.null()";
  }

  if (typeof val === "string") {
    if (opts.coerce) {
      if (ISO_DATE_RE.test(val)) return "z.coerce.date()";
      if (EMAIL_RE.test(val)) return "z.coerce.string().email()";
      if (URL_RE.test(val)) return "z.coerce.string().url()";
      if (UUID_RE.test(val)) return "z.coerce.string().uuid()";
      return "z.coerce.string()";
    }
    if (EMAIL_RE.test(val)) return "z.string().email()";
    if (URL_RE.test(val)) return "z.string().url()";
    if (UUID_RE.test(val)) return "z.string().uuid()";
    if (ISO_DATE_RE.test(val)) return "z.string().datetime()";
    return "z.string()";
  }

  if (typeof val === "number") {
    return opts.coerce ? "z.coerce.number()" : "z.number()";
  }

  if (typeof val === "boolean") {
    return opts.coerce ? "z.coerce.boolean()" : "z.boolean()";
  }

  if (Array.isArray(val)) {
    if (val.length === 0) {
      return "z.array(z.unknown())";
    }
    const elemType = generateZodValue(val[0], opts, indentLevel);
    return `z.array(${elemType})`;
  }

  if (typeof val === "object") {
    const keys = Object.keys(val as Record<string, unknown>);
    if (keys.length === 0) {
      return "z.object({})";
    }
    const lines = keys.map((key) => {
      const childVal = (val as Record<string, unknown>)[key];
      let fieldType = generateZodValue(childVal, opts, indentLevel + 1);
      if (opts.allOptional) {
        fieldType += ".optional()";
      }
      return `${innerIndent}${formatKey(key)}: ${fieldType},`;
    });
    return `z.object({\n${lines.join("\n")}\n${indent}})`;
  }

  return "z.unknown()";
}

function generateYupValue(val: unknown, opts: JsonToZodOptions, indentLevel: number): string {
  const indent = "  ".repeat(indentLevel);
  const innerIndent = "  ".repeat(indentLevel + 1);

  if (val === null) {
    return opts.allOptional
      ? "yup.mixed().nullable().optional()"
      : "yup.mixed().nullable().required()";
  }

  if (typeof val === "string") {
    let base = "yup.string()";
    if (EMAIL_RE.test(val)) {
      base = "yup.string().email()";
    } else if (URL_RE.test(val)) {
      base = "yup.string().url()";
    } else if (UUID_RE.test(val)) {
      base = "yup.string().uuid()";
    } else if (ISO_DATE_RE.test(val)) {
      base = "yup.date()";
    }
    return opts.allOptional ? `${base}.optional()` : `${base}.required()`;
  }

  if (typeof val === "number") {
    return opts.allOptional ? "yup.number().optional()" : "yup.number().required()";
  }

  if (typeof val === "boolean") {
    return opts.allOptional ? "yup.boolean().optional()" : "yup.boolean().required()";
  }

  if (Array.isArray(val)) {
    if (val.length === 0) {
      const base = "yup.array()";
      return opts.allOptional ? `${base}.optional()` : `${base}.required()`;
    }
    const elemType = generateYupValue(val[0], opts, indentLevel);
    const base = `yup.array().of(${elemType})`;
    return opts.allOptional ? `${base}.optional()` : `${base}.required()`;
  }

  if (typeof val === "object") {
    const keys = Object.keys(val as Record<string, unknown>);
    if (keys.length === 0) {
      const base = "yup.object({})";
      return opts.allOptional ? `${base}.optional()` : `${base}.required()`;
    }
    const lines = keys.map((key) => {
      const childVal = (val as Record<string, unknown>)[key];
      const fieldType = generateYupValue(childVal, opts, indentLevel + 1);
      return `${innerIndent}${formatKey(key)}: ${fieldType},`;
    });
    const base = `yup.object({\n${lines.join("\n")}\n${indent}})`;
    return opts.allOptional ? `${base}.optional()` : `${base}.required()`;
  }

  return opts.allOptional ? "yup.mixed().optional()" : "yup.mixed().required()";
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

    const zodBody = generateZodValue(parsed, options, 0);
    const zodCode = `import { z } from "zod";\n\nexport const ${sName} = ${zodBody};\n\nexport type ${typeName} = z.infer<typeof ${sName}>;\n`;

    const yupBody = generateYupValue(parsed, options, 0);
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
