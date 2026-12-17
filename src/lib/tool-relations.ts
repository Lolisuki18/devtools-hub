import { toolsRegistry, type ToolId } from "@/lib/tools-registry";

/** Hand-picked "you may also need" links; keeps related tools one click away and strengthens internal linking. */
export const TOOL_RELATIONS: Partial<Record<ToolId, ToolId[]>> = {
  "json-formatter": ["json-to-zod", "data-format-converter", "json-diff", "json-to-code", "json-schema-validator"],
  "json-to-code": ["json-formatter", "json-to-zod", "curl-to-code"],
  "json-to-zod": ["json-formatter", "json-to-code", "data-format-converter", "json-schema-validator"],
  "data-format-converter": ["json-formatter", "docker-to-compose", "json-to-zod"],
  "base64-url-encoder": ["jwt-decoder", "uuid-hash-generator", "timestamp-converter", "image-base64", "base-converter"],
  "markdown-editor": ["text-diff-checker", "regex-tester", "open-graph-previewer"],
  "regex-tester": ["text-diff-checker", "markdown-editor", "curl-to-code"],
  "text-diff-checker": ["json-diff", "regex-tester", "markdown-editor", "text-stats"],
  "jwt-decoder": ["jwt-security-audit", "base64-url-encoder", "timestamp-converter", "hmac-generator"],
  "jwt-security-audit": ["jwt-decoder", "csp-builder", "uuid-hash-generator", "password-generator"],
  "curl-to-code": ["json-to-code", "http-reference", "url-parser"],
  "uuid-hash-generator": ["base64-url-encoder", "jwt-decoder", "db-pk-calculator", "password-generator", "hmac-generator"],
  "shadcn-theme": ["contrast-checker", "css-to-tailwind", "framer-spring"],
  "framer-spring": ["css-to-tailwind", "shadcn-theme", "svg-to-tsx"],
  "css-to-tailwind": ["shadcn-theme", "contrast-checker", "svg-to-tsx"],
  "cron-visualizer": ["cron-generator", "timestamp-converter", "docker-to-compose"],
  "svg-to-tsx": ["css-to-tailwind", "image-compressor", "framer-spring"],
  "open-graph-previewer": ["image-compressor", "http-reference", "csp-builder"],
  "docker-to-compose": ["data-format-converter", "cron-visualizer", "csp-builder"],
  "csp-builder": ["http-reference", "jwt-security-audit", "open-graph-previewer"],
  "ef-core-to-sql": ["sql-explain-visualizer", "db-pk-calculator", "json-to-code", "sql-formatter"],
  "sql-explain-visualizer": ["ef-core-to-sql", "db-pk-calculator", "text-diff-checker", "sql-formatter"],
  "db-pk-calculator": ["uuid-hash-generator", "sql-explain-visualizer", "ef-core-to-sql"],
  "embeddings-similarity": ["ai-tokenizer", "image-ocr", "text-diff-checker"],
  "ai-tokenizer": ["embeddings-similarity", "image-ocr", "json-formatter"],
  "image-ocr": ["ai-tokenizer", "image-compressor", "embeddings-similarity"],
  "pqc-playground": ["jwt-security-audit", "uuid-hash-generator", "base64-url-encoder"],
  "timestamp-converter": ["cron-visualizer", "jwt-decoder", "base64-url-encoder"],
  "contrast-checker": ["shadcn-theme", "css-to-tailwind", "image-compressor"],
  "image-compressor": ["svg-to-tsx", "open-graph-previewer", "image-ocr", "image-base64"],
  "http-reference": ["curl-to-code", "csp-builder", "url-parser"],
  "url-parser": ["curl-to-code", "http-reference", "base64-url-encoder", "open-graph-previewer", "slug-maker"],
  "json-diff": ["json-formatter", "text-diff-checker", "data-format-converter", "json-schema-validator"],
  "unit-converter": ["contrast-checker", "db-pk-calculator", "shadcn-theme", "base-converter"],
  "cron-generator": ["cron-visualizer", "timestamp-converter", "docker-to-compose"],
  "chmod-calculator": ["docker-to-compose", "jwt-security-audit", "csp-builder"],
  "image-base64": ["base64-url-encoder", "image-compressor", "svg-to-tsx"],
  "sql-formatter": ["sql-explain-visualizer", "ef-core-to-sql", "db-pk-calculator"],
  "password-generator": ["uuid-hash-generator", "jwt-security-audit", "totp-generator"],
  "json-schema-validator": ["json-formatter", "json-to-zod", "json-diff"],
  "case-converter": ["regex-tester", "text-diff-checker", "slug-maker"],
  "json-path-tester": ["json-formatter", "json-diff"],
  "pem-decoder": ["jwt-decoder", "csp-builder"],
  "qr-code-generator": ["qr-code-reader", "base64-url-encoder", "url-parser"],
  "qr-code-reader": ["qr-code-generator", "url-parser"],
  "hmac-generator": ["uuid-hash-generator", "jwt-decoder"],
  "totp-generator": ["password-generator", "jwt-security-audit"],
  "base-converter": ["unit-converter", "base64-url-encoder"],
  "slug-maker": ["case-converter", "url-parser"],
  "text-stats": ["case-converter", "text-diff-checker"],
  // @new-tool-relation
};

/** Related tools that actually exist in the registry (defensive against renamed ids). */
export function getRelatedTools(id: string) {
  const ids = TOOL_RELATIONS[id as ToolId] ?? [];
  return ids.flatMap((rid) => toolsRegistry.find((t) => t.id === rid) ?? []);
}
