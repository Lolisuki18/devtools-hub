import { ImageResponse } from "next/og";

// iOS home-screen icon (iOS ignores SVG icons).
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #064e3b 0%, #059669 100%)",
          color: "#d1fae5",
          fontSize: 78,
          fontWeight: 800,
        }}
      >
        {"</>"}
      </div>
    ),
    { ...size }
  );
}
