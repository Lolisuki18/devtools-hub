// Kept apart from the step implementations so the share-link schema can list the ids without loading the converters.
/** Every step a pipeline can contain. Each one is a pure text → text function. */
export const STEP_IDS = [
  "base64-decode",
  "base64-encode",
  "url-decode",
  "url-encode",
  "html-decode",
  "html-escape",
  "unicode-unescape",
  "json-format",
  "json-minify",
  "json-to-yaml",
  "yaml-to-json",
  "jwt-header",
  "jwt-payload",
  "trim",
  "trim-lines",
  "remove-empty-lines",
  "unique-lines",
  "sort-lines",
  "reverse-lines",
  "lowercase",
  "uppercase",
  "camel-case",
  "snake-case",
  "kebab-case",
  "slug",
] as const;
export type StepId = (typeof STEP_IDS)[number];

export const MAX_STEPS = 12;
