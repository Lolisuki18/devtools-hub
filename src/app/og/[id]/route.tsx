import { ImageResponse } from "next/og";

import { dictionaries } from "@/lib/i18n/translations";

// One share image per tool (Facebook, Zalo, Telegram, Slack, X…), rendered once at build time.
// Text is the English name on purpose: the built-in font has no Vietnamese diacritics.
export const dynamic = "force-static";
export const dynamicParams = false;

const IDS = Object.keys(dictionaries.en.tools);

export function generateStaticParams() {
  return IDS.map((id) => ({ id }));
}

function clip(text: string, max: number) {
  const clean = text.trim().replace(/\s+/g, " ");
  return clean.length <= max ? clean : `${clean.slice(0, max - 1).trimEnd()}…`;
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tool = (dictionaries.en.tools as Record<string, { title: string; description: string }>)[id];
  const title = clip(tool?.title ?? "Developer tools", 60);
  const description = clip(tool?.description ?? "Free developer tools that run in your browser.", 120);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "70px 90px",
          background: "linear-gradient(135deg, #04130d 0%, #064e3b 55%, #059669 100%)",
          color: "white",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 76,
              height: 76,
              borderRadius: 20,
              background: "rgba(255,255,255,0.12)",
              border: "3px solid rgba(110,231,183,0.6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 34,
              fontWeight: 800,
              color: "#6ee7b7",
            }}
          >
            {"</>"}
          </div>
          <div style={{ display: "flex", fontSize: 56, fontWeight: 800, letterSpacing: -2 }}>
            Verd<span style={{ color: "#6ee7b7" }}>bench</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: title.length > 34 ? 68 : 84, fontWeight: 800, lineHeight: 1.1, letterSpacing: -2 }}>{title}</div>
          <div style={{ display: "flex", marginTop: 26, fontSize: 36, lineHeight: 1.3, color: "#d1fae5", maxWidth: 1000 }}>{description}</div>
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#a7f3d0" }}>Free · No sign-up · Runs 100% in your browser</div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
