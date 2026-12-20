import { describe, expect, it } from "vitest";

import { decodeShareState, encodeShareState } from "@/components/share-button";

function toBase64Url(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

describe("share link encoding", () => {
  it("round-trips state", async () => {
    const state = { input: "héllo", n: 3 };
    expect(await decodeShareState(await encodeShareState(state))).toEqual(state);
  });

  it("refuses a deflate bomb instead of inflating it", async () => {
    // ~50 MB of zeros compresses to a few KB, far over the decoded-size cap.
    const stream = new CompressionStream("deflate-raw");
    const writer = stream.writable.getWriter();
    void writer.write(new Uint8Array(50_000_000));
    void writer.close();
    const bomb = new Uint8Array(await new Response(stream.readable).arrayBuffer());
    expect(await decodeShareState(`z=${toBase64Url(bomb)}`)).toBeUndefined();
  });
});
