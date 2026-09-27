export type CodecMode = "base64" | "url";
export type CodecDirection = "encode" | "decode";

export type CodecResult =
  | { success: true; data: string }
  | { success: false; error: "invalidBase64" | "invalidUrl" };

function encodeBase64(input: string): CodecResult {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return { success: true, data: btoa(binary) };
}

function decodeBase64(input: string): CodecResult {
  try {
    const binary = atob(input);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return { success: true, data: new TextDecoder("utf-8", { fatal: true }).decode(bytes) };
  } catch {
    return { success: false, error: "invalidBase64" };
  }
}

function encodeUrl(input: string): CodecResult {
  return { success: true, data: encodeURIComponent(input) };
}

function decodeUrl(input: string): CodecResult {
  try {
    return { success: true, data: decodeURIComponent(input) };
  } catch {
    return { success: false, error: "invalidUrl" };
  }
}

export function transform(
  mode: CodecMode,
  direction: CodecDirection,
  input: string
): CodecResult {
  if (mode === "base64") {
    return direction === "encode" ? encodeBase64(input) : decodeBase64(input);
  }
  return direction === "encode" ? encodeUrl(input) : decodeUrl(input);
}
