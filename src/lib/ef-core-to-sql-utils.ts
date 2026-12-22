// C# EF Core Entity to PostgreSQL DDL Parser and Generator
// 100% Client-Side TypeScript Implementation

export type NamingConvention = "snake_case" | "camelCase" | "PascalCase" | "UPPER_SNAKE_CASE";
export type IdentityStyle = "identity" | "serial" | "none";

export interface EFCoreToSqlOptions {
  namingConvention: NamingConvention;
  identityStyle: IdentityStyle;
  ifNotExists: boolean;
  dropTableIfExists: boolean;
  includeIndexes: boolean;
  includeForeignKeys: boolean;
  includeComments: boolean;
  defaultVarcharLength: number;
  useTimestamptz: boolean;
  defaultSchema: string;
  generateUuidDefaults: boolean;
  pluralizeTableNames: boolean;
  onDeleteAction: "NO ACTION" | "RESTRICT" | "CASCADE" | "SET NULL";
}

export const DEFAULT_EF_CORE_OPTIONS: EFCoreToSqlOptions = {
  namingConvention: "snake_case",
  identityStyle: "identity",
  ifNotExists: true,
  dropTableIfExists: false,
  includeIndexes: true,
  includeForeignKeys: true,
  includeComments: true,
  defaultVarcharLength: 255,
  useTimestamptz: true,
  defaultSchema: "",
  generateUuidDefaults: true,
  pluralizeTableNames: true,
  onDeleteAction: "CASCADE",
};

export interface ParsedForeignKey {
  constraintName: string;
  columnName: string;
  targetTable: string;
  targetColumn: string;
  onDelete?: string;
}

export interface ParsedIndex {
  name: string;
  columns: string[];
  isUnique: boolean;
}

export interface ParsedColumn {
  propertyName: string;
  columnName: string;
  csharpType: string;
  cleanType: string;
  pgType: string;
  isNullable: boolean;
  isPrimaryKey: boolean;
  isIdentity: boolean;
  defaultValue?: string;
  comment?: string;
  isNavigation: boolean;
  foreignKey?: {
    targetTable: string;
    targetColumn: string;
  };
}

export interface ParsedEntity {
  className: string;
  tableName: string;
  schema?: string;
  comment?: string;
  columns: ParsedColumn[];
  primaryKeys: string[];
  indexes: ParsedIndex[];
  foreignKeys: ParsedForeignKey[];
  warnings: string[];
}

export interface ParseResult {
  sql: string;
  entities: ParsedEntity[];
  tablesCount: number;
  columnsCount: number;
  warnings: string[];
  errors: string[];
}

// Preset definitions
export interface EFCorePreset {
  id: string;
  nameVi: string;
  nameEn: string;
  descriptionVi: string;
  descriptionEn: string;
  code: string;
}

export const EF_CORE_PRESETS: EFCorePreset[] = [
  {
    id: "user-entity",
    nameVi: "User Entity (Xác thực & Phân quyền)",
    nameEn: "User Entity (Auth & Identity)",
    descriptionVi: "Thực thể người dùng với Identity PK, Index Unique Email/Username, DateTimeOffset và Navigation",
    descriptionEn: "User entity with Identity PK, Unique Indexes, DateTimeOffset, and Navigation properties",
    code: `using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace Verdbench.Entities
{
    [Table("users", Schema = "auth")]
    [Index(nameof(Email), IsUnique = true)]
    [Index(nameof(Username), IsUnique = true)]
    [Comment("Bảng lưu trữ thông tin người dùng hệ thống")]
    public class User
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        [MaxLength(50)]
        [Column("username")]
        public string Username { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [MaxLength(255)]
        [Column("email")]
        public string Email { get; set; } = string.Empty;

        [Required]
        [Column("password_hash")]
        public string PasswordHash { get; set; } = string.Empty;

        [MaxLength(100)]
        public string? FullName { get; set; }

        public bool IsActive { get; set; } = true;

        public bool IsEmailVerified { get; set; } = false;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? UpdatedAt { get; set; }

        public DateTimeOffset? LastLoginAt { get; set; }

        [Column("roles", TypeName = "text[]")]
        public string[] Roles { get; set; } = new[] { "User" };

        [NotMapped]
        public string DisplayName => FullName ?? Username;

        // Navigation properties (ignored in SQL table columns)
        public virtual ICollection<Order> Orders { get; set; } = new List<Order>();
    }
}`,
  },
  {
    id: "product-entity",
    nameVi: "Product Entity (E-Commerce & JSONB)",
    nameEn: "Product Entity (E-Commerce & JSONB)",
    descriptionVi: "Thực thể sản phẩm với UUID gen_random_uuid(), Decimal precision, JSONB và Khóa ngoại",
    descriptionEn: "Product entity with UUID PK, Decimal precision, JSONB metadata, and Foreign Key",
    code: `using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace Verdbench.Entities
{
    [Table("products")]
    [Index(nameof(Sku), IsUnique = true)]
    [Index(nameof(CategoryId), nameof(CreatedAt))]
    public class Product
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();

        [Required]
        [StringLength(150)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        public string Sku { get; set; } = string.Empty;

        public string? Description { get; set; }

        [Required]
        [Precision(18, 2)]
        public decimal Price { get; set; }

        [Column("cost_price", TypeName = "numeric(18,2)")]
        public decimal? CostPrice { get; set; }

        public int StockQuantity { get; set; } = 0;

        public bool IsDiscontinued { get; set; } = false;

        public double Rating { get; set; } = 0.0;

        [Column("attributes", TypeName = "jsonb")]
        public string? AttributesJson { get; set; }

        [Required]
        [Column("category_id")]
        [ForeignKey("Category")]
        public int CategoryId { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? DeletedAt { get; set; }

        // Navigation reference property
        public virtual Category? Category { get; set; }
    }
}`,
  },
  {
    id: "order-multi-entity",
    nameVi: "Order & OrderItem (Quan hệ 1 - Nhiều)",
    nameEn: "Order & OrderItem (One-to-Many)",
    descriptionVi: "Hai thực thể liên kết khóa ngoại Order và OrderItem với Composite Index và Identity",
    descriptionEn: "Two relational entities with Foreign Key, Composite Index and Identity configuration",
    code: `using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace Verdbench.Entities
{
    [Table("orders")]
    [Index(nameof(OrderNumber), IsUnique = true)]
    public class Order
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Required]
        [MaxLength(32)]
        [Column("order_number")]
        public string OrderNumber { get; set; } = string.Empty;

        [Required]
        [Column("user_id")]
        public int UserId { get; set; }

        [Precision(18, 2)]
        public decimal TotalAmount { get; set; }

        [MaxLength(20)]
        public string Status { get; set; } = "Pending";

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        public virtual ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
    }

    [Table("order_items")]
    [Index(nameof(OrderId), nameof(ProductId))]
    public class OrderItem
    {
        [Key]
        public long Id { get; set; }

        [Required]
        [Column("order_id")]
        [ForeignKey("Order")]
        public long OrderId { get; set; }

        [Required]
        [Column("product_id")]
        public Guid ProductId { get; set; }

        public int Quantity { get; set; } = 1;

        [Precision(18, 2)]
        public decimal UnitPrice { get; set; }

        // Navigation properties
        public virtual Order? Order { get; set; }
    }
}`,
  },
  {
    id: "blog-post-tag",
    nameVi: "Blog Article (CMS & Mảng PostgreSQL)",
    nameEn: "Blog Article (CMS & Array types)",
    descriptionVi: "Thực thể bài viết với kiểu chuỗi TEXT không giới hạn, mảng Tags text[] và bộ đếm",
    descriptionEn: "Blog entity with unbounded TEXT, PostgreSQL text[] array, and view counters",
    code: `using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace Verdbench.Entities
{
    [Table("articles", Schema = "blog")]
    [Index(nameof(Slug), IsUnique = true)]
    public class Article
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();

        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [Required]
        [MaxLength(250)]
        public string Slug { get; set; } = string.Empty;

        [Required]
        public string Content { get; set; } = string.Empty;

        [MaxLength(500)]
        public string? Excerpt { get; set; }

        public string[] Tags { get; set; } = Array.Empty<string>();

        public int ViewCount { get; set; } = 0;

        public bool IsPublished { get; set; } = false;

        public DateTimeOffset? PublishedAt { get; set; }

        public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    }
}`,
  },
];

// Helper: Convert identifier casing
export function applyNamingConvention(str: string, convention: NamingConvention): string {
  if (!str) return "";

  // Split into words by uppercase transitions or underscores/hyphens
  const words = str
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1_$2")
    .replace(/([a-z\d])([A-Z])/g, "$1_$2")
    .replace(/[-\s]+/g, "_")
    .split("_")
    .filter(Boolean);

  if (words.length === 0) return str;

  switch (convention) {
    case "snake_case":
      return words.map((w) => w.toLowerCase()).join("_");
    case "UPPER_SNAKE_CASE":
      return words.map((w) => w.toUpperCase()).join("_");
    case "camelCase":
      return (
        words[0].toLowerCase() +
        words
          .slice(1)
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          .join("")
      );
    case "PascalCase":
      return words
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join("");
    default:
      return str;
  }
}

// Simple English pluralizer for entity to table names (when no [Table] attribute)
export function pluralizeName(name: string): string {
  if (!name) return name;
  if (name.endsWith("y") && !/[aeiou]y$/i.test(name)) {
    return name.slice(0, -1) + "ies";
  }
  if (name.endsWith("s") || name.endsWith("x") || name.endsWith("z") || name.endsWith("ch") || name.endsWith("sh")) {
    return name + "es";
  }
  return name + "s";
}

// Map C# types to PostgreSQL types
export function mapCSharpTypeToPg(
  rawType: string,
  maxLength: number | undefined,
  precision: { p: number; s: number } | undefined,
  columnTypeName: string | undefined,
  options: EFCoreToSqlOptions
): { pgType: string; isArray: boolean; isKnownScalar: boolean } {
  // If TypeName is explicitly set via [Column(TypeName = "...")], use it directly!
  if (columnTypeName) {
    return { pgType: columnTypeName.trim(), isArray: columnTypeName.includes("[]"), isKnownScalar: true };
  }

  let clean = rawType.trim();
  // Handle Nullable<T>
  const nullableMatch = clean.match(/^Nullable<(.+)>$/);
  if (nullableMatch) {
    clean = nullableMatch[1].trim();
  }
  // Strip trailing ?
  if (clean.endsWith("?")) {
    clean = clean.slice(0, -1).trim();
  }

  // Handle arrays e.g. string[], int[], byte[]
  if (clean === "byte[]" || clean === "Byte[]") {
    return { pgType: "BYTEA", isArray: false, isKnownScalar: true };
  }

  const isArray = clean.endsWith("[]") || clean.startsWith("List<") || clean.startsWith("IList<") || clean.startsWith("IEnumerable<");
  let itemType = clean;
  if (clean.endsWith("[]")) {
    itemType = clean.slice(0, -2).trim();
  } else if (clean.startsWith("List<") || clean.startsWith("IList<") || clean.startsWith("IEnumerable<")) {
    const inner = clean.replace(/^(List|IList|IEnumerable)<(.+)>$/, "$2").trim();
    itemType = inner;
  }

  const lower = itemType.toLowerCase();

  let basePg = "";
  let isKnown = true;

  switch (lower) {
    case "int":
    case "int32":
    case "system.int32":
      basePg = "INTEGER";
      break;
    case "long":
    case "int64":
    case "system.int64":
      basePg = "BIGINT";
      break;
    case "short":
    case "int16":
    case "system.int16":
    case "byte":
    case "sbyte":
      basePg = "SMALLINT";
      break;
    case "uint":
      basePg = "BIGINT";
      break;
    case "ulong":
      basePg = "NUMERIC(20, 0)";
      break;
    case "ushort":
      basePg = "INTEGER";
      break;
    case "bool":
    case "boolean":
    case "system.boolean":
      basePg = "BOOLEAN";
      break;
    case "string":
    case "system.string":
      if (maxLength && maxLength > 0) {
        basePg = `VARCHAR(${maxLength})`;
      } else {
        basePg = "TEXT";
      }
      break;
    case "char":
    case "system.char":
      basePg = "CHAR(1)";
      break;
    case "decimal":
    case "system.decimal":
      if (precision) {
        basePg = `NUMERIC(${precision.p}, ${precision.s})`;
      } else {
        basePg = "NUMERIC(18, 2)";
      }
      break;
    case "double":
    case "system.double":
      basePg = "DOUBLE PRECISION";
      break;
    case "float":
    case "single":
    case "system.single":
      basePg = "REAL";
      break;
    case "guid":
    case "system.guid":
      basePg = "UUID";
      break;
    case "datetime":
    case "system.datetime":
      basePg = options.useTimestamptz ? "TIMESTAMPTZ" : "TIMESTAMP";
      break;
    case "datetimeoffset":
    case "system.datetimeoffset":
      basePg = "TIMESTAMPTZ";
      break;
    case "dateonly":
    case "system.dateonly":
      basePg = "DATE";
      break;
    case "timeonly":
    case "system.timeonly":
      basePg = "TIME";
      break;
    case "timespan":
    case "system.timespan":
      basePg = "INTERVAL";
      break;
    case "jsondocument":
    case "jsonelement":
    case "jsonobject":
    case "jobject":
      basePg = "JSONB";
      break;
    default:
      // Unknown type or navigation entity
      isKnown = false;
      basePg = "TEXT";
      break;
  }

  if (isArray && isKnown) {
    return { pgType: `${basePg}[]`, isArray: true, isKnownScalar: true };
  }

  return { pgType: basePg, isArray, isKnownScalar: isKnown };
}

// Clean and parse default values from C# syntax
function parseDefaultValue(val: string, pgType: string, options: EFCoreToSqlOptions): string | undefined {
  if (!val) return undefined;
  const trimmed = val.trim().replace(/;$/, "");

  if (trimmed === "true" || trimmed === "false") {
    return trimmed;
  }
  if (!isNaN(Number(trimmed))) {
    return trimmed;
  }
  // String literal
  const strMatch = trimmed.match(/^"([^"]*)"$/) || trimmed.match(/^string\.Empty$/);
  if (strMatch) {
    return strMatch[0] === "string.Empty" ? "''" : `'${strMatch[1]}'`;
  }
  // Guid
  if (trimmed.includes("Guid.NewGuid()") || trimmed.includes("Guid.CreateVersion7()")) {
    return options.generateUuidDefaults ? "gen_random_uuid()" : undefined;
  }
  // DateTime
  if (trimmed.includes("DateTime.UtcNow") || trimmed.includes("DateTimeOffset.UtcNow")) {
    return "CURRENT_TIMESTAMP";
  }
  if (trimmed.includes("DateTime.Now") || trimmed.includes("DateTimeOffset.Now")) {
    return "NOW()";
  }
  if (trimmed.includes("Array.Empty") || trimmed.includes("new string[]") || trimmed.includes("new int[]")) {
    return "'{}'";
  }

  return undefined;
}

// Parse attributes from a string block like [Table("users", Schema = "auth")][Index(nameof(Email))]
interface ExtractedAttribute {
  name: string;
  argsRaw: string;
}

function extractAttributes(raw: string): ExtractedAttribute[] {
  const result: ExtractedAttribute[] = [];
  const regex = /\[([A-Za-z0-9_.]+)(?:\(([^\]]*)\))?\]/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(raw)) !== null) {
    const fullName = match[1];
    const shortName = fullName.split(".").pop() || fullName;
    const args = match[2] || "";
    result.push({ name: shortName, argsRaw: args });
  }

  return result;
}

// Parse arguments in attribute string
function parseAttributeArg(argsRaw: string, paramName: string): string | undefined {
  if (!argsRaw) return undefined;
  // Look for named param e.g. Schema = "auth" or TypeName = "jsonb"
  const namedRegex = new RegExp(`${paramName}\\s*=\\s*"([^"]+)"`, "i");
  const namedMatch = argsRaw.match(namedRegex);
  if (namedMatch) return namedMatch[1];

  // Also check named boolean or enum
  const valRegex = new RegExp(`${paramName}\\s*=\\s*([A-Za-z0-9_.]+)`, "i");
  const valMatch = argsRaw.match(valRegex);
  if (valMatch) return valMatch[1];

  return undefined;
}

// Helper to extract first positional string or number
function getFirstPositionalArg(argsRaw: string): string | undefined {
  if (!argsRaw) return undefined;
  // String argument: "abc"
  const strMatch = argsRaw.match(/^\s*"([^"]+)"/);
  if (strMatch) return strMatch[1];

  // nameof(Prop)
  const nameofMatch = argsRaw.match(/^\s*nameof\s*\(\s*([A-Za-z0-9_.]+)\s*\)/i);
  if (nameofMatch) return nameofMatch[1].split(".").pop();

  // Number argument: 255
  const numMatch = argsRaw.match(/^\s*(\d+)/);
  if (numMatch) return numMatch[1];

  return undefined;
}

/** Index of the "}" matching the "{" just before `start` (string literals skipped), or the end of the code. */
function findClosingBrace(code: string, start: number): number {
  const token = /"(?:\\.|[^"\\\n])*"|[{}]/g;
  token.lastIndex = start;
  let depth = 1;
  for (let m = token.exec(code); m; m = token.exec(code)) {
    if (m[0] === "{") depth++;
    else if (m[0] === "}" && --depth === 0) return m.index;
  }
  return code.length;
}

// Parse class definition block
export function parseEFCoreEntities(csharpCode: string, options: EFCoreToSqlOptions): ParseResult {
  const warnings: string[] = [];
  const errors: string[] = [];
  const entities: ParsedEntity[] = [];

  if (!csharpCode || !csharpCode.trim()) {
    return {
      sql: "",
      entities: [],
      tablesCount: 0,
      columnsCount: 0,
      warnings: ["Vui lòng nhập mã nguồn C# Entity."],
      errors: [],
    };
  }

  // Remove single line and block comments for parsing, but keep clean text
  const cleanCode = csharpCode
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*/g, "");

  // Match class blocks: attributes followed by `public (partial )?class (or record) ClassName`
  const classRegex = /((?:\[[^\]]+\]\s*)*)(?:public\s+|internal\s+)?(?:partial\s+)?(?:class|record)\s+([A-Za-z0-9_]+)(?:\s*:[^{]+)?\s*\{/g;

  let classMatch: RegExpExecArray | null;

  while ((classMatch = classRegex.exec(cleanCode)) !== null) {
    const classAttributesRaw = classMatch[1] || "";
    const className = classMatch[2];
    const bodyEnd = findClosingBrace(cleanCode, classRegex.lastIndex);
    const classBody = cleanCode.slice(classRegex.lastIndex, bodyEnd);
    classRegex.lastIndex = bodyEnd;

    const classAttrs = extractAttributes(classAttributesRaw);

    // Check [NotMapped] on class
    if (classAttrs.some((a) => a.name === "NotMapped")) {
      continue;
    }

    // Table name & schema
    let tableName = "";
    let schema = options.defaultSchema || undefined;

    const tableAttr = classAttrs.find((a) => a.name === "Table");
    if (tableAttr) {
      const explicitTable = getFirstPositionalArg(tableAttr.argsRaw);
      if (explicitTable) {
        tableName = explicitTable;
      }
      const explicitSchema = parseAttributeArg(tableAttr.argsRaw, "Schema");
      if (explicitSchema) {
        schema = explicitSchema;
      }
    }

    if (!tableName) {
      // Convention: ClassName pluralized + casing
      const name = options.pluralizeTableNames ? pluralizeName(className) : className;
      tableName = applyNamingConvention(name, options.namingConvention);
    }

    // Comment attribute
    const commentAttr = classAttrs.find((a) => a.name === "Comment");
    const classComment = commentAttr ? getFirstPositionalArg(commentAttr.argsRaw) : undefined;

    // Indexes on class
    const indexes: ParsedIndex[] = [];
    const indexAttrs = classAttrs.filter((a) => a.name === "Index");
    for (const idx of indexAttrs) {
      const isUnique = parseAttributeArg(idx.argsRaw, "IsUnique") === "true";
      const customName = parseAttributeArg(idx.argsRaw, "Name") || parseAttributeArg(idx.argsRaw, "AnonymousName");

      // Extract column names from nameof(...) or "ColName"
      const cols: string[] = [];
      const colRegex = /(?:nameof\s*\(\s*([A-Za-z0-9_.]+)\s*\)|"([^"]+)")/g;
      let colMatch: RegExpExecArray | null;
      while ((colMatch = colRegex.exec(idx.argsRaw)) !== null) {
        const rawCol = colMatch[1] ? colMatch[1].split(".").pop()! : colMatch[2];
        if (rawCol && rawCol.toLowerCase() !== "isunique" && rawCol.toLowerCase() !== "name") {
          cols.push(applyNamingConvention(rawCol, options.namingConvention));
        }
      }

      if (cols.length > 0) {
        const indexName = customName || `ix_${tableName}_${cols.join("_")}`;
        indexes.push({
          name: applyNamingConvention(indexName, options.namingConvention),
          columns: cols,
          isUnique,
        });
      }
    }

    // Parse properties inside class
    // Matches attributes + modifiers + type + PropName + { get; ... } + optional default val
    const propRegex =
      /((?:\[[^\]]+\]\s*)*)(?:(?:public|protected|internal|private|virtual|override|new|readonly|static|required)\s+)*([A-Za-z0-9_<>[\]?, ]+?)\s+([A-Za-z0-9_]+)\s*\{([^}]*)\}(?:\s*=\s*([^;]+);)?/g;

    const columns: ParsedColumn[] = [];
    const foreignKeys: ParsedForeignKey[] = [];
    let propMatch: RegExpExecArray | null;

    while ((propMatch = propRegex.exec(classBody)) !== null) {
      const propAttrsRaw = propMatch[1] || "";
      const rawType = propMatch[2]
        .replace(
          /\b(public|protected|internal|private|virtual|override|new|readonly|static|required)\b/g,
          ""
        )
        .trim();
      const propName = propMatch[3].trim();
      const bodyContent = propMatch[4].trim();
      const rawDefault = propMatch[5]?.trim();

      // Check if it's an expression-bodied getter only or lacks setter
      // EF Core ignores properties without setters unless backing fields are used
      if (!bodyContent.includes("set") && !bodyContent.includes("init")) {
        continue;
      }

      const propAttrs = extractAttributes(propAttrsRaw);

      // Check [NotMapped]
      if (propAttrs.some((a) => a.name === "NotMapped")) {
        continue;
      }

      // Check for navigation collection (e.g. ICollection<T>, List<T>)
      const isCollectionNav =
        /^(?:ICollection|IList|List|IEnumerable|HashSet|ISet)<([A-Za-z0-9_]+)>$/.test(rawType) &&
        !rawType.includes("string") &&
        !rawType.includes("int") &&
        !rawType.includes("byte");

      if (isCollectionNav) {
        // Navigation collection - not a DB column
        continue;
      }

      // Column name override
      let columnName = applyNamingConvention(propName, options.namingConvention);
      let columnTypeName: string | undefined;

      const colAttr = propAttrs.find((a) => a.name === "Column");
      if (colAttr) {
        const explicitCol = getFirstPositionalArg(colAttr.argsRaw);
        if (explicitCol) {
          columnName = explicitCol;
        }
        columnTypeName = parseAttributeArg(colAttr.argsRaw, "TypeName");
      }

      // MaxLength / StringLength
      let maxLength: number | undefined;
      const maxLenAttr = propAttrs.find((a) => a.name === "MaxLength");
      if (maxLenAttr) {
        const val = getFirstPositionalArg(maxLenAttr.argsRaw);
        if (val) maxLength = parseInt(val, 10);
      }
      const strLenAttr = propAttrs.find((a) => a.name === "StringLength");
      if (strLenAttr && !maxLength) {
        const val = getFirstPositionalArg(strLenAttr.argsRaw);
        if (val) maxLength = parseInt(val, 10);
      }

      // Precision attribute [Precision(18, 2)]
      let precision: { p: number; s: number } | undefined;
      const precisionAttr = propAttrs.find((a) => a.name === "Precision");
      if (precisionAttr) {
        const match = precisionAttr.argsRaw.match(/(\d+)\s*,\s*(\d+)/);
        if (match) {
          precision = { p: parseInt(match[1], 10), s: parseInt(match[2], 10) };
        }
      }

      // Primary Key
      const isKeyAttr = propAttrs.some((a) => a.name === "Key");
      const isKeyConvention =
        propName.toLowerCase() === "id" ||
        propName.toLowerCase() === `${className.toLowerCase()}id`;
      const isPrimaryKey = isKeyAttr || isKeyConvention;

      // Identity detection
      let isIdentity = false;
      const dbGenAttr = propAttrs.find((a) => a.name === "DatabaseGenerated");
      if (dbGenAttr) {
        if (dbGenAttr.argsRaw.includes("Identity")) {
          isIdentity = true;
        }
      } else if (isPrimaryKey && (rawType.includes("int") || rawType.includes("long"))) {
        // EF Core default convention: integer PK is Identity
        isIdentity = true;
      }

      // Nullability
      const hasRequired = propAttrs.some((a) => a.name === "Required");
      const hasQuestionMark = rawType.includes("?") || rawType.startsWith("Nullable<");
      let isNullable = hasQuestionMark;

      // Value types in C# are non-nullable by default unless ? is present
      const isValueType = /^(int|long|short|byte|bool|decimal|double|float|DateTime|DateTimeOffset|DateOnly|TimeOnly|TimeSpan|Guid)$/i.test(
        rawType.replace("?", "").trim()
      );

      if (isValueType && !hasQuestionMark) {
        isNullable = false;
      }
      if (hasRequired || isPrimaryKey) {
        isNullable = false;
      }

      // Mapping to PostgreSQL
      const { pgType, isKnownScalar } = mapCSharpTypeToPg(
        rawType,
        maxLength,
        precision,
        columnTypeName,
        options
      );

      // If it's not a known scalar and not marked with [Column], it might be a single reference navigation (e.g. `public virtual Category Category { get; set; }`)
      if (!isKnownScalar && !columnTypeName) {
        // Navigation reference property - skip column generation
        continue;
      }

      // Default value
      let defaultValue: string | undefined;
      const defaultValAttr = propAttrs.find((a) => a.name === "DefaultValue");
      if (defaultValAttr) {
        const raw = getFirstPositionalArg(defaultValAttr.argsRaw);
        if (raw) defaultValue = parseDefaultValue(raw, pgType, options);
      } else if (rawDefault) {
        defaultValue = parseDefaultValue(rawDefault, pgType, options);
      }

      // Comment
      const colCommentAttr = propAttrs.find((a) => a.name === "Comment");
      const comment = colCommentAttr ? getFirstPositionalArg(colCommentAttr.argsRaw) : undefined;

      // Foreign key attribute
      const fkAttr = propAttrs.find((a) => a.name === "ForeignKey");
      let fkInfo: { targetTable: string; targetColumn: string } | undefined;
      if (fkAttr) {
        const targetRef = getFirstPositionalArg(fkAttr.argsRaw);
        if (targetRef) {
          // Guess target table from reference name
          const targetTable = applyNamingConvention(
            options.pluralizeTableNames ? pluralizeName(targetRef) : targetRef,
            options.namingConvention
          );
          fkInfo = {
            targetTable,
            targetColumn: applyNamingConvention("id", options.namingConvention),
          };

          foreignKeys.push({
            constraintName: `fk_${tableName}_${columnName}`,
            columnName,
            targetTable,
            targetColumn: fkInfo.targetColumn,
            onDelete: options.onDeleteAction,
          });
        }
      }

      columns.push({
        propertyName: propName,
        columnName,
        csharpType: rawType,
        cleanType: rawType.replace("?", "").trim(),
        pgType,
        isNullable,
        isPrimaryKey,
        isIdentity,
        defaultValue,
        comment,
        isNavigation: false,
        foreignKey: fkInfo,
      });
    }

    // Determine primary keys
    const pks = columns.filter((c) => c.isPrimaryKey).map((c) => c.columnName);

    entities.push({
      className,
      tableName,
      schema,
      comment: classComment,
      columns,
      primaryKeys: pks,
      indexes,
      foreignKeys,
      warnings: [],
    });
  }

  if (entities.length === 0) {
    return {
      sql: "-- Không tìm thấy lớp C# POCO hợp lệ.\n-- Đảm bảo mã C# có định dạng: public class User { public int Id { get; set; } }",
      entities: [],
      tablesCount: 0,
      columnsCount: 0,
      warnings: ["Không phát hiện được khai báo class POCO nào trong mã C#."],
      errors: [],
    };
  }

  // Generate PostgreSQL DDL statements
  const sqlStatements: string[] = [];
  let totalColumns = 0;

  for (const entity of entities) {
    totalColumns += entity.columns.length;
    const cleanTableName = entity.schema ? `${entity.schema}.${entity.tableName}` : entity.tableName;

    // Optional DROP TABLE
    if (options.dropTableIfExists) {
      sqlStatements.push(`DROP TABLE IF EXISTS ${cleanTableName} CASCADE;`);
    }

    // CREATE TABLE
    const ifNotExistsClause = options.ifNotExists ? "IF NOT EXISTS " : "";
    const colLines: string[] = [];

    // Check if composite PK
    const isCompositePK = entity.primaryKeys.length > 1;

    for (const col of entity.columns) {
      let colDef = `    ${col.columnName.padEnd(20)} `;

      // Identity & Type formatting
      if (col.isPrimaryKey && !isCompositePK && col.isIdentity && options.identityStyle === "serial") {
        if (col.cleanType.toLowerCase() === "long" || col.cleanType.toLowerCase() === "int64") {
          colDef += "BIGSERIAL PRIMARY KEY";
        } else {
          colDef += "SERIAL PRIMARY KEY";
        }
      } else {
        colDef += col.pgType;

        if (col.isPrimaryKey && !isCompositePK && col.isIdentity && options.identityStyle === "identity") {
          colDef += " GENERATED BY DEFAULT AS IDENTITY";
        }

        if (col.isPrimaryKey && !isCompositePK) {
          colDef += " PRIMARY KEY";
        } else if (!col.isNullable) {
          colDef += " NOT NULL";
        }

        if (col.defaultValue && !col.isIdentity) {
          colDef += ` DEFAULT ${col.defaultValue}`;
        }
      }

      colLines.push(colDef);
    }

    // If composite PK
    if (isCompositePK) {
      colLines.push(`    PRIMARY KEY (${entity.primaryKeys.join(", ")})`);
    }

    // Add inline foreign keys if enabled and single entity
    if (options.includeForeignKeys && entity.foreignKeys.length > 0) {
      for (const fk of entity.foreignKeys) {
        colLines.push(
          `    CONSTRAINT ${fk.constraintName} FOREIGN KEY (${fk.columnName}) REFERENCES ${fk.targetTable} (${fk.targetColumn}) ON DELETE ${fk.onDelete || options.onDeleteAction}`
        );
      }
    }

    const createTableSql = `CREATE TABLE ${ifNotExistsClause}${cleanTableName} (\n${colLines.join(",\n")}\n);`;
    sqlStatements.push(createTableSql);

    // Table comment
    if (options.includeComments && entity.comment) {
      sqlStatements.push(`COMMENT ON TABLE ${cleanTableName} IS '${entity.comment.replace(/'/g, "''")}';`);
    }

    // Column comments
    if (options.includeComments) {
      for (const col of entity.columns) {
        if (col.comment) {
          sqlStatements.push(
            `COMMENT ON COLUMN ${cleanTableName}.${col.columnName} IS '${col.comment.replace(/'/g, "''")}';`
          );
        }
      }
    }

    // Indexes
    if (options.includeIndexes && entity.indexes.length > 0) {
      for (const idx of entity.indexes) {
        const uniqueClause = idx.isUnique ? "UNIQUE " : "";
        const ifNotExistsIdx = options.ifNotExists ? "IF NOT EXISTS " : "";
        sqlStatements.push(
          `CREATE ${uniqueClause}INDEX ${ifNotExistsIdx}${idx.name} ON ${cleanTableName} (${idx.columns.join(", ")});`
        );
      }
    }
  }

  const generatedSql = sqlStatements.join("\n\n");

  return {
    sql: generatedSql,
    entities,
    tablesCount: entities.length,
    columnsCount: totalColumns,
    warnings,
    errors,
  };
}
