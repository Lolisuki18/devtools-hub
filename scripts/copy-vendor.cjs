#!/usr/bin/env node
// Copies the in-browser AI runtime (Transformers.js + the ONNX WebAssembly binaries) from node_modules into
// public/vendor/transformers so the embeddings worker can load it from our own origin (offline, no CDN).
//
// These files are byte-for-byte copies of what the two packages ship, so they are generated (and git-ignored)
// instead of committed: ~40 MB stays out of the repository. Versions are pinned by package-lock.json.
// Runs automatically before `dev` and `build`; run it by hand with `npm run vendor`.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const dest = path.join(root, "public", "vendor", "transformers");

/** Resolves a package's directory without relying on `require.resolve` of its (possibly restricted) exports map. */
function packageDir(name) {
  const dir = path.join(root, "node_modules", name);
  if (!fs.existsSync(path.join(dir, "package.json"))) return null;
  return dir;
}

const sources = [
  { pkg: "@xenova/transformers", dir: "dist", files: ["transformers.min.js"] },
  { pkg: "onnxruntime-web", dir: "dist", files: ["ort-wasm.wasm", "ort-wasm-simd.wasm", "ort-wasm-threaded.wasm", "ort-wasm-simd-threaded.wasm"] },
];

function sameContent(a, b) {
  if (!fs.existsSync(b)) return false;
  const sa = fs.statSync(a);
  const sb = fs.statSync(b);
  return sa.size === sb.size && fs.readFileSync(a).equals(fs.readFileSync(b));
}

function fail(message) {
  console.error(`copy-vendor: ${message}`);
  process.exit(1);
}

fs.mkdirSync(dest, { recursive: true });
let copied = 0;
let upToDate = 0;

for (const { pkg, dir, files } of sources) {
  const base = packageDir(pkg);
  if (!base) fail(`"${pkg}" is not installed. Run "npm install" (it is a devDependency, so dev dependencies must be installed to build).`);
  for (const file of files) {
    const from = path.join(base, dir, file);
    if (!fs.existsSync(from)) fail(`${pkg} does not ship ${dir}/${file} (unexpected version?). Check the pinned version in package-lock.json.`);
    const to = path.join(dest, file);
    if (sameContent(from, to)) {
      upToDate++;
    } else {
      fs.copyFileSync(from, to);
      copied++;
    }
  }
}

console.log(`copy-vendor: ${copied} copied, ${upToDate} already up to date -> public/vendor/transformers`);
