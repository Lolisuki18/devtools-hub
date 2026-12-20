import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "JSON to Code (TypeScript, C#, Java, Dart)",
  category: "Data",
  overview:
    "In modern software development, writing data-model classes (data transfer objects, models, interfaces) from JSON API responses takes a lot of time and invites typos in property names. The Verdbench JSON to Code tool uses a powerful static type-conversion engine (the quicktype-core engine, running right in the browser) to infer types and nested relationships and generate convention-following source code for the 4 most popular languages: TypeScript, C# (.NET), Java and Dart (Flutter).",
  features: [
    {
      title: "Smart automatic type inference",
      description:
        "Detects nested objects, arrays of objects, union types and nullable (optional) fields automatically.",
    },
    {
      title: "Naming-convention normalisation",
      description:
        "Converts property names from the JSON's snake_case to camelCase for TypeScript/Dart or PascalCase for C#, adding mapping attributes (JsonPropertyName/JsonProperty) automatically.",
    },
    {
      title: "Latest language features",
      description:
        "Supports C# 10+ records, Dart 3 sound null safety with fromJson/toJson, Java POJOs with Jackson annotations, and TypeScript interfaces or type aliases.",
    },
  ],
  cheatsheet: {
    title: "Output syntax and annotations by language",
    description:
      "How the engine maps JSON properties to each language's idiomatic syntax:",
    headers: ["Target language", "Generated structure", "JSON mapping attribute", "Recommended serialization"],
    rows: [
      [
        "TypeScript",
        "export interface User { id: number; name?: string; }",
        "Keep the name or use decorators",
        "JSON.parse(text) as User, or a Zod schema",
      ],
      [
        "C# (.NET)",
        "public record User([property: JsonPropertyName(\"id\")] long Id);",
        "[JsonPropertyName(\"id\")] or [JsonProperty(\"id\")]",
        "System.Text.Json.JsonSerializer.Deserialize<User>(json)",
      ],
      [
        "Java (Spring / Android)",
        "public class User { @JsonProperty(\"id\") private Long id; }",
        '@JsonProperty("id") or Lombok @Data',
        "Jackson ObjectMapper or Google Gson",
      ],
      [
        "Dart (Flutter)",
        "class User { final int id; factory User.fromJson(...) }",
        "Map<String, dynamic> mapping",
        "dart:convert jsonDecode() or json_serializable",
      ],
    ],
  },
  faqs: [
    {
      question: "In TypeScript, when should I use 'interface' and when a 'type alias'?",
      answer:
        "Both define data shapes in a similar way. `interface` is recommended for object-oriented DTOs and models thanks to extension (extends) and TypeScript's declaration merging. A `type alias` is better when you need union types (A | B), tuples or primitive type aliases.",
    },
    {
      question: "Why use a C# 'record' instead of a 'class' for DTO models?",
      answer:
        "C# records (introduced in C# 9) are designed for immutable, data-centric types. A record gives you value equality, a readable ToString() and a compact positional declaration, with better memory performance than a traditional class.",
    },
    {
      question: "What happens if a JSON field is sometimes a number and sometimes a string (or null)?",
      answer:
        "The Verdbench analyser infers a merged type (a union such as `string | number` in TypeScript, or `object` / `dynamic` in C# and Dart). If a property appears in one object but not in another, it is automatically marked optional (`?`).",
    },
    {
      question: "Is the generated code safe to use in a commercial production project?",
      answer:
        "Yes. The output is plain TypeScript/C#/Java/Dart code with no dependency on Verdbench. You own the generated code completely.",
    },
  ],
};
