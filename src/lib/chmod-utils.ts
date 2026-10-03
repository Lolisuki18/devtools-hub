export type Who = "owner" | "group" | "others";
export type Bit = "read" | "write" | "execute";

export type Permissions = Record<Who, Record<Bit, boolean>> & {
  setuid: boolean;
  setgid: boolean;
  sticky: boolean;
};

export const WHO_LIST: Who[] = ["owner", "group", "others"];
export const BIT_LIST: Bit[] = ["read", "write", "execute"];
const BIT_VALUE: Record<Bit, number> = { read: 4, write: 2, execute: 1 };

export function emptyPermissions(): Permissions {
  const none = () => ({ read: false, write: false, execute: false });
  return { owner: none(), group: none(), others: none(), setuid: false, setgid: false, sticky: false };
}

function digit(bits: Record<Bit, boolean>): number {
  return BIT_LIST.reduce((sum, b) => sum + (bits[b] ? BIT_VALUE[b] : 0), 0);
}

/** Octal string, 3 digits (or 4 when setuid/setgid/sticky is set). */
export function toOctal(p: Permissions): string {
  const special = (p.setuid ? 4 : 0) + (p.setgid ? 2 : 0) + (p.sticky ? 1 : 0);
  const base = `${digit(p.owner)}${digit(p.group)}${digit(p.others)}`;
  return special ? `${special}${base}` : base;
}

export function fromOctal(text: string): Permissions | null {
  const t = text.trim();
  if (!/^[0-7]{3,4}$/.test(t)) return null;
  const digits = t.padStart(4, "0").split("").map(Number);
  const p = emptyPermissions();
  p.setuid = (digits[0] & 4) !== 0;
  p.setgid = (digits[0] & 2) !== 0;
  p.sticky = (digits[0] & 1) !== 0;
  WHO_LIST.forEach((who, i) => {
    BIT_LIST.forEach((bit) => {
      p[who][bit] = (digits[i + 1] & BIT_VALUE[bit]) !== 0;
    });
  });
  return p;
}

/** ls -l style string, e.g. rwxr-xr-x (with s/S/t/T for special bits). */
export function toSymbolic(p: Permissions): string {
  const triplet = (bits: Record<Bit, boolean>, special: boolean, specialChar: string) => {
    const r = bits.read ? "r" : "-";
    const w = bits.write ? "w" : "-";
    let x = bits.execute ? "x" : "-";
    if (special) x = bits.execute ? specialChar : specialChar.toUpperCase();
    return r + w + x;
  };
  return (
    triplet(p.owner, p.setuid, "s") + triplet(p.group, p.setgid, "s") + triplet(p.others, p.sticky, "t")
  );
}

/** Parses "rwxr-xr-x" (9 chars, optional leading file-type char) back into permissions. */
export function fromSymbolic(text: string): Permissions | null {
  let t = text.trim();
  if (t.length === 10 && /^[-dlcbps]/.test(t)) t = t.slice(1);
  if (!/^[r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-]$/.test(t)) return null;
  const p = emptyPermissions();
  WHO_LIST.forEach((who, i) => {
    const [r, w, x] = t.slice(i * 3, i * 3 + 3);
    p[who].read = r === "r";
    p[who].write = w === "w";
    p[who].execute = x === "x" || x === "s" || x === "t";
    if (i === 0 && (x === "s" || x === "S")) p.setuid = true;
    if (i === 1 && (x === "s" || x === "S")) p.setgid = true;
    if (i === 2 && (x === "t" || x === "T")) p.sticky = true;
  });
  return p;
}

export interface PermissionNote {
  level: "warning" | "info";
  key: "worldWritable" | "setuid" | "noOwnerRead" | "stickyDir";
}

/** Heuristic security hints shown next to the result. */
export function analyzePermissions(p: Permissions): PermissionNote[] {
  const notes: PermissionNote[] = [];
  if (p.others.write) notes.push({ level: "warning", key: "worldWritable" });
  if (p.setuid || p.setgid) notes.push({ level: "warning", key: "setuid" });
  if (!p.owner.read && (p.group.read || p.others.read)) notes.push({ level: "info", key: "noOwnerRead" });
  if (p.sticky) notes.push({ level: "info", key: "stickyDir" });
  return notes;
}
