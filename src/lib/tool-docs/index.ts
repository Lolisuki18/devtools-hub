import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";
import type { ToolId } from "@/lib/tools-registry";

import { doc as jsonFormatter } from "./json-formatter";
import { doc as base64UrlEncoder } from "./base64-url-encoder";
import { doc as markdownEditor } from "./markdown-editor";
import { doc as regexTester } from "./regex-tester";
import { doc as textDiffChecker } from "./text-diff-checker";
import { doc as jwtDecoder } from "./jwt-decoder";
import { doc as jsonToCode } from "./json-to-code";
import { doc as curlToCode } from "./curl-to-code";
import { doc as uuidHashGenerator } from "./uuid-hash-generator";
import { doc as jsonToZod } from "./json-to-zod";
import { doc as shadcnTheme } from "./shadcn-theme";
import { doc as framerSpring } from "./framer-spring";
import { doc as cssToTailwind } from "./css-to-tailwind";
import { doc as cronVisualizer } from "./cron-visualizer";
import { doc as svgToTsx } from "./svg-to-tsx";
import { doc as openGraphPreviewer } from "./open-graph-previewer";
import { doc as dockerToCompose } from "./docker-to-compose";
import { doc as cspBuilder } from "./csp-builder";
import { doc as efCoreToSql } from "./ef-core-to-sql";
import { doc as embeddingsSimilarity } from "./embeddings-similarity";
import { doc as aiTokenizer } from "./ai-tokenizer";
import { doc as imageOcr } from "./image-ocr";
import { doc as sqlExplainVisualizer } from "./sql-explain-visualizer";
import { doc as jwtSecurityAudit } from "./jwt-security-audit";
import { doc as dbPkCalculator } from "./db-pk-calculator";
import { doc as pqcPlayground } from "./pqc-playground";
import { doc as timestampConverter } from "./timestamp-converter";
import { doc as contrastChecker } from "./contrast-checker";
import { doc as dataFormatConverter } from "./data-format-converter";
import { doc as imageCompressor } from "./image-compressor";
import { doc as httpReference } from "./http-reference";
import { doc as urlParser } from "./url-parser";
import { doc as jsonDiff } from "./json-diff";
import { doc as unitConverter } from "./unit-converter";
import { doc as cronGenerator } from "./cron-generator";
import { doc as chmodCalculator } from "./chmod-calculator";
import { doc as imageBase64 } from "./image-base64";
import { doc as sqlFormatter } from "./sql-formatter";
import { doc as passwordGenerator } from "./password-generator";
import { doc as jsonSchemaValidator } from "./json-schema-validator";
import { doc as caseConverter } from "./case-converter";
import { doc as jsonPathTester } from "./json-path-tester";
import { doc as pemDecoder } from "./pem-decoder";
import { doc as qrCodeGenerator } from "./qr-code-generator";
import { doc as qrCodeReader } from "./qr-code-reader";
import { doc as hmacGenerator } from "./hmac-generator";
import { doc as totpGenerator } from "./totp-generator";
import { doc as baseConverter } from "./base-converter";
import { doc as slugMaker } from "./slug-maker";
import { doc as textStats } from "./text-stats";
import { doc as rsaEcdsaKeyGenerator } from "./rsa-ecdsa-key-generator";
import { doc as gitignoreGenerator } from "./gitignore-generator";
import { doc as fetchToCurl } from "./fetch-to-curl";
import { doc as htmlEntityUnicode } from "./html-entity-unicode";
import { doc as idToolkit } from "./id-toolkit";
import { doc as colorConverter } from "./color-converter";
import { doc as cidrCalculator } from "./cidr-calculator";
import { doc as jsonCsvConverter } from "./json-csv-converter";
import { doc as envJsonConverter } from "./env-json-converter";
import { doc as jwtDiff } from "./jwt-diff";
import { doc as envDiff } from "./env-diff";
import { doc as pipelineBuilder } from "./pipeline-builder";
// @new-tool-import

/**
 * Every tool's documentation. Pages import their own `@/lib/tool-docs/<id>` module directly so a page only
 * ships its own text; this aggregate exists for tests and tooling that need the full set.
 */

export const TOOL_DOCUMENTATION_MAP: Record<ToolId, Omit<ToolDocumentationProps, "toolId">> = {
  "json-formatter": jsonFormatter,
  "base64-url-encoder": base64UrlEncoder,
  "markdown-editor": markdownEditor,
  "regex-tester": regexTester,
  "text-diff-checker": textDiffChecker,
  "jwt-decoder": jwtDecoder,
  "json-to-code": jsonToCode,
  "curl-to-code": curlToCode,
  "uuid-hash-generator": uuidHashGenerator,
  "json-to-zod": jsonToZod,
  "shadcn-theme": shadcnTheme,
  "framer-spring": framerSpring,
  "css-to-tailwind": cssToTailwind,
  "cron-visualizer": cronVisualizer,
  "svg-to-tsx": svgToTsx,
  "open-graph-previewer": openGraphPreviewer,
  "docker-to-compose": dockerToCompose,
  "csp-builder": cspBuilder,
  "ef-core-to-sql": efCoreToSql,
  "embeddings-similarity": embeddingsSimilarity,
  "ai-tokenizer": aiTokenizer,
  "image-ocr": imageOcr,
  "sql-explain-visualizer": sqlExplainVisualizer,
  "jwt-security-audit": jwtSecurityAudit,
  "db-pk-calculator": dbPkCalculator,
  "pqc-playground": pqcPlayground,
  "timestamp-converter": timestampConverter,
  "contrast-checker": contrastChecker,
  "data-format-converter": dataFormatConverter,
  "image-compressor": imageCompressor,
  "http-reference": httpReference,
  "url-parser": urlParser,
  "json-diff": jsonDiff,
  "unit-converter": unitConverter,
  "cron-generator": cronGenerator,
  "chmod-calculator": chmodCalculator,
  "image-base64": imageBase64,
  "sql-formatter": sqlFormatter,
  "password-generator": passwordGenerator,
  "json-schema-validator": jsonSchemaValidator,
  "case-converter": caseConverter,
  "json-path-tester": jsonPathTester,
  "pem-decoder": pemDecoder,
  "qr-code-generator": qrCodeGenerator,
  "qr-code-reader": qrCodeReader,
  "hmac-generator": hmacGenerator,
  "totp-generator": totpGenerator,
  "base-converter": baseConverter,
  "slug-maker": slugMaker,
  "text-stats": textStats,
  "rsa-ecdsa-key-generator": rsaEcdsaKeyGenerator,
  "gitignore-generator": gitignoreGenerator,
  "fetch-to-curl": fetchToCurl,
  "html-entity-unicode": htmlEntityUnicode,
  "id-toolkit": idToolkit,
  "color-converter": colorConverter,
  "cidr-calculator": cidrCalculator,
  "json-csv-converter": jsonCsvConverter,
  "env-json-converter": envJsonConverter,
  "jwt-diff": jwtDiff,
  "env-diff": envDiff,
  "pipeline-builder": pipelineBuilder,
  // @new-tool-doc
};
