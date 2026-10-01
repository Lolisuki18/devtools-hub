// Empty shim for Node built-in modules (fs, path) in client-side bundle
export const existsSync = () => false;
export const lstatSync = () => ({ isSymbolicLink: () => false });
export const readlinkSync = () => "";
export const createReadStream = () => null;
export const readFileSync = () => "";
export const writeFileSync = () => {};
export const promises = {};

// path shim
export const isAbsolute = (p?: string) => (p ? p.startsWith("/") || /^[a-zA-Z]:/.test(p) : false);
export const join = (...args: string[]) => args.filter(Boolean).join("/");
export const dirname = (p?: string) => (p ? p.replace(/\\/g, "/").split("/").slice(0, -1).join("/") || "." : ".");
export const resolve = (...args: string[]) => args.filter(Boolean).join("/");
export const basename = (p?: string) => (p ? p.replace(/\\/g, "/").split("/").pop() || "" : "");
export const extname = (p?: string) => (p && p.includes(".") ? `.${p.split(".").pop()}` : "");
export const sep = "/";

const emptyShim = {
  existsSync,
  lstatSync,
  readlinkSync,
  createReadStream,
  readFileSync,
  writeFileSync,
  promises,
  isAbsolute,
  join,
  dirname,
  resolve,
  basename,
  extname,
  sep,
};

export default emptyShim;
