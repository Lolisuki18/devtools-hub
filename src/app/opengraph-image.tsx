import { ImageResponse } from "next/og";

// Share image for every page (Facebook, Zalo, Slack, X…). Rendered once at build time.
// Text is Latin-only on purpose: the built-in font has no Vietnamese diacritics.
export const alt = "Verdbench - developer tools that run 100% in your browser";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 90px",
          background: "linear-gradient(135deg, #04130d 0%, #064e3b 55%, #059669 100%)",
          color: "white",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <div
            style={{
              width: 120,
              height: 120,
              borderRadius: 28,
              background: "rgba(255,255,255,0.12)",
              border: "3px solid rgba(110,231,183,0.6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 56,
              fontWeight: 800,
              color: "#6ee7b7",
            }}
          >
            {"</>"}
          </div>
          <div style={{ display: "flex", fontSize: 108, fontWeight: 800, letterSpacing: -3 }}>
            Verd<span style={{ color: "#6ee7b7" }}>bench</span>
          </div>
        </div>
        <div style={{ marginTop: 44, fontSize: 46, lineHeight: 1.25, color: "#d1fae5", maxWidth: 940 }}>
          Developer tools that run 100% in your browser
        </div>
        <div style={{ marginTop: 28, fontSize: 30, color: "#a7f3d0" }}>
          JSON · JWT · Regex · cURL · SQL · Base64 · 40+ free tools
        </div>
      </div>
    ),
    { ...size }
  );
}
