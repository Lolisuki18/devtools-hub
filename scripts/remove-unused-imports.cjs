// Removes unused imports (and nothing else) from the given files using the TypeScript language service.
// Usage: node scripts/remove-unused-imports.cjs <file> [file...]
const ts = require("typescript");
const fs = require("fs");
const path = require("path");

const configPath = ts.findConfigFile(process.cwd(), ts.sys.fileExists, "tsconfig.json");
const config = ts.parseJsonConfigFileContent(ts.readConfigFile(configPath, ts.sys.readFile).config, ts.sys, process.cwd());
const files = process.argv.slice(2).map((f) => path.resolve(f));

const versions = new Map();
const host = {
  getScriptFileNames: () => config.fileNames,
  getScriptVersion: (f) => String(versions.get(f) ?? 0),
  getScriptSnapshot: (f) => (fs.existsSync(f) ? ts.ScriptSnapshot.fromString(fs.readFileSync(f, "utf8")) : undefined),
  getCurrentDirectory: () => process.cwd(),
  getCompilationSettings: () => config.options,
  getDefaultLibFileName: (o) => ts.getDefaultLibFilePath(o),
  fileExists: ts.sys.fileExists,
  readFile: ts.sys.readFile,
  readDirectory: ts.sys.readDirectory,
  directoryExists: ts.sys.directoryExists,
  getDirectories: ts.sys.getDirectories,
};
const service = ts.createLanguageService(host, ts.createDocumentRegistry());

for (const file of files) {
  const edits = service.organizeImports({ type: "file", fileName: file, mode: ts.OrganizeImportsMode.RemoveUnused }, {}, {});
  for (const change of edits) {
    let text = fs.readFileSync(change.fileName, "utf8");
    for (const tc of [...change.textChanges].sort((a, b) => b.span.start - a.span.start)) {
      text = text.slice(0, tc.span.start) + tc.newText + text.slice(tc.span.start + tc.span.length);
    }
    fs.writeFileSync(change.fileName, text, "utf8");
    versions.set(change.fileName, (versions.get(change.fileName) ?? 0) + 1);
    console.log("cleaned", path.relative(process.cwd(), change.fileName));
  }
}
