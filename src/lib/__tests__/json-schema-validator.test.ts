import { describe, expect, it } from "vitest";
import { deepEqual, inferSchema, validateAgainstSchema, validateJsonText } from "../json-schema-validator-utils";

const keywords = (schema: unknown, data: unknown) => validateAgainstSchema(schema, data).errors.map((e) => `${e.path}:${e.keyword}`);

describe("json-schema-validator-utils", () => {
  it("accepts valid data and reports nothing", () => {
    const schema = { type: "object", required: ["a"], properties: { a: { type: "integer" } } };
    expect(validateAgainstSchema(schema, { a: 1 })).toEqual({ valid: true, errors: [], truncated: false });
  });

  it("checks types, including integer vs number", () => {
    expect(keywords({ type: "integer" }, 1.5)).toEqual(["$:type"]);
    expect(keywords({ type: "number" }, 1)).toEqual([]);
    expect(keywords({ type: ["string", "null"] }, 3)).toEqual(["$:type"]);
    expect(keywords({ type: ["string", "null"] }, null)).toEqual([]);
  });

  it("reports required and additionalProperties with the offending path", () => {
    const schema = { type: "object", required: ["id"], properties: { id: { type: "string" } }, additionalProperties: false };
    expect(keywords(schema, { extra: 1 })).toEqual(["$:required", "$.extra:additionalProperties"]);
  });

  it("walks nested objects and arrays", () => {
    const schema = { type: "object", properties: { users: { type: "array", items: { type: "object", properties: { age: { type: "integer", minimum: 0 } } } } } };
    expect(keywords(schema, { users: [{ age: 3 }, { age: -1 }, { age: "x" }] })).toEqual(["$.users[1].age:minimum", "$.users[2].age:type"]);
  });

  it("validates strings: length, pattern, format", () => {
    expect(keywords({ type: "string", minLength: 3 }, "ab")).toEqual(["$:minLength"]);
    expect(keywords({ type: "string", pattern: "^a+$" }, "ab")).toEqual(["$:pattern"]);
    expect(keywords({ format: "email" }, "nope")).toEqual(["$:format"]);
    expect(keywords({ format: "email" }, "a@b.co")).toEqual([]);
    expect(keywords({ format: "date" }, "2024-02-30")).toEqual(["$:format"]);
    expect(keywords({ format: "date-time" }, "2024-02-29T10:00:00Z")).toEqual([]);
    expect(keywords({ format: "uuid" }, "123e4567-e89b-12d3-a456-426614174000")).toEqual([]);
  });

  it("counts string length in code points", () => {
    expect(keywords({ maxLength: 1 }, "😀")).toEqual([]);
  });

  it("validates numeric bounds and multipleOf", () => {
    expect(keywords({ minimum: 5 }, 4)).toEqual(["$:minimum"]);
    expect(keywords({ exclusiveMaximum: 5 }, 5)).toEqual(["$:exclusiveMaximum"]);
    expect(keywords({ minimum: 5, exclusiveMinimum: true }, 5)).toEqual(["$:exclusiveMinimum"]); // draft-04 form
    expect(keywords({ multipleOf: 0.1 }, 0.3)).toEqual([]);
    expect(keywords({ multipleOf: 3 }, 10)).toEqual(["$:multipleOf"]);
  });

  it("validates arrays: size, uniqueness, tuples, contains", () => {
    expect(keywords({ minItems: 2 }, [1])).toEqual(["$:minItems"]);
    expect(keywords({ uniqueItems: true }, [1, { a: 1 }, { a: 1 }])).toEqual(["$[2]:uniqueItems"]);
    expect(keywords({ items: [{ type: "string" }, { type: "number" }], additionalItems: false }, ["a", 1, true])).toEqual(["$[2]:additionalItems"]);
    expect(keywords({ prefixItems: [{ type: "string" }], items: { type: "number" } }, ["a", 1, "b"])).toEqual(["$[2]:type"]);
    expect(keywords({ contains: { type: "string" } }, [1, 2])).toEqual(["$:contains"]);
  });

  it("supports enum and const with deep equality", () => {
    expect(keywords({ enum: [1, "a", { x: [1] }] }, { x: [1] })).toEqual([]);
    expect(keywords({ enum: [1, 2] }, 3)).toEqual(["$:enum"]);
    expect(keywords({ const: { a: 1 } }, { a: 2 })).toEqual(["$:const"]);
  });

  it("supports combinators", () => {
    expect(keywords({ anyOf: [{ type: "string" }, { type: "number" }] }, true)).toEqual(["$:anyOf"]);
    expect(keywords({ oneOf: [{ type: "number" }, { minimum: 0 }] }, 5)).toEqual(["$:oneOfMany"]);
    expect(keywords({ oneOf: [{ type: "string" }, { type: "boolean" }] }, 5)).toEqual(["$:oneOfNone"]);
    expect(keywords({ allOf: [{ minimum: 1 }, { maximum: 3 }] }, 5)).toEqual(["$:maximum"]);
    expect(keywords({ not: { type: "string" } }, "x")).toEqual(["$:not"]);
  });

  it("supports if / then / else", () => {
    const schema = { if: { properties: { kind: { const: "a" } } }, then: { required: ["x"] }, else: { required: ["y"] } };
    expect(keywords(schema, { kind: "a" })).toEqual(["$:required"]);
    expect(keywords(schema, { kind: "a", x: 1 })).toEqual([]);
    expect(keywords(schema, { kind: "b" })).toEqual(["$:required"]);
  });

  it("resolves local $ref and reports unresolved ones", () => {
    const schema = { definitions: { pos: { type: "integer", minimum: 1 } }, properties: { n: { $ref: "#/definitions/pos" } } };
    expect(keywords(schema, { n: 0 })).toEqual(["$.n:minimum"]);
    expect(keywords({ $ref: "#/nope" }, 1)).toEqual(["$:schema"]);
  });

  it("handles recursive $ref without blowing up", () => {
    const schema = { $ref: "#/$defs/node", $defs: { node: { type: "object", properties: { next: { $ref: "#/$defs/node" } } } } };
    expect(validateAgainstSchema(schema, { next: { next: { next: {} } } }).valid).toBe(true);
    expect(keywords(schema, { next: { next: 3 } })).toEqual(["$.next.next:type"]);
    // a schema that only refers to itself must terminate and flag the problem
    const loop = { $ref: "#" };
    expect(validateAgainstSchema(loop, 1).errors[0].keyword).toBe("schema");
  });

  it("supports patternProperties, propertyNames and dependentRequired", () => {
    expect(keywords({ patternProperties: { "^x-": { type: "string" } } }, { "x-a": 1, y: 2 })).toEqual(["$[\"x-a\"]:type"]);
    expect(keywords({ propertyNames: { maxLength: 2 } }, { abc: 1 })).toEqual(["$:propertyNames"]);
    expect(keywords({ dependentRequired: { card: ["cvv"] } }, { card: 1 })).toEqual(["$:dependentRequired"]);
    expect(keywords({ dependencies: { card: ["cvv"] } }, { card: 1 })).toEqual(["$:dependentRequired"]);
  });

  it("boolean schemas", () => {
    expect(keywords(true, 1)).toEqual([]);
    expect(keywords(false, 1)).toEqual(["$:false"]);
    expect(keywords({ properties: { a: false } }, { a: 1 })).toEqual(["$.a:false"]);
  });

  it("flags invalid regex patterns in the schema instead of throwing", () => {
    expect(keywords({ pattern: "(" }, "x")).toEqual(["$:schema"]);
  });

  it("caps the number of reported errors", () => {
    const outcome = validateAgainstSchema({ items: { type: "string" } }, Array.from({ length: 10 }, (_, i) => i), { maxErrors: 3 });
    expect(outcome.errors).toHaveLength(3);
    expect(outcome.truncated).toBe(true);
  });

  it("reports which text failed to parse", () => {
    expect(validateJsonText("{", "{}")).toMatchObject({ ok: false, side: "schema" });
    expect(validateJsonText("{}", "{")).toMatchObject({ ok: false, side: "data" });
    expect(validateJsonText('{"type":"string"}', "1")).toMatchObject({ ok: true, outcome: { valid: false } });
  });

  it("infers a schema that accepts the sample it came from", () => {
    const sample = { id: 1, name: "a", tags: ["x", "y"], nested: { ok: true, none: null } };
    const schema = inferSchema(sample);
    expect(validateAgainstSchema(schema, sample).valid).toBe(true);
    expect(schema).toMatchObject({ type: "object", required: ["id", "name", "tags", "nested"] });
    expect(validateAgainstSchema(schema, { ...sample, id: "1" }).valid).toBe(false);
  });

  it("deepEqual ignores key order", () => {
    expect(deepEqual({ a: 1, b: [1, 2] }, { b: [1, 2], a: 1 })).toBe(true);
    expect(deepEqual([1], { 0: 1 })).toBe(false);
  });
});
