import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "WCAG Contrast Checker",
  category: "Design",
  overview:
    "Light-grey text on a white background may look elegant, yet older readers, people with low vision and anyone outdoors in bright sun may not be able to read it. The W3C's WCAG 2.x guidelines set minimum contrast ratios between text and background so content stays accessible. This tool calculates the contrast ratio with the exact WCAG relative-luminance formula (using the `colord` library), grades pass or fail for AA and AAA on normal text, large text and UI components, and suggests the nearest text colour that reaches AA.",
  features: [
    {
      title: "Full AA / AAA grading",
      description:
        "Instant results for normal text (AA 4.5:1, AAA 7:1), large text (AA 3:1, AAA 4.5:1) and UI or graphical components (AA 3:1), shown as clear green and red badges.",
    },
    {
      title: "Flexible colour input",
      description:
        "Accepts hex (#RGB, #RRGGBB), rgb(), hsl() and CSS colour names (for example rebeccapurple), with a visual colour picker and a button to swap text and background.",
    },
    {
      title: "Suggests a compliant text colour",
      description:
        "When a pair fails AA, the tool adjusts the text colour's lightness (keeping its hue) until it reaches 4.5:1 and lets you apply it in one click. The preview shows large text, a paragraph and a button so you can judge it in practice.",
    },
  ],
  cheatsheet: {
    title: "WCAG 2.x contrast thresholds",
    description: "Minimum ratio (text against background) for each conformance level:",
    headers: ["Content type", "AA", "AAA"],
    rows: [
      ["Normal text (< 24px, or < 18.66px bold)", "4.5 : 1", "7 : 1"],
      ["Large text (≥ 24px, or ≥ 18.66px bold)", "3 : 1", "4.5 : 1"],
      ["UI components, icons, input borders", "3 : 1", "—"],
      ["Logos and purely decorative text", "Not required", "Not required"],
    ],
  },
  faqs: [
    {
      question: "Should I aim for AA or AAA?",
      answer:
        "AA is the minimum most laws and corporate standards require, and a realistic target for most interfaces. AAA is stricter and not always achievable with brand colours; use it for long-form reading content (articles, documentation) where you can.",
    },
    {
      question: "How are colours with transparency (alpha) handled?",
      answer:
        "Text colour with alpha below 1 is blended over the background before the ratio is calculated, because that is the colour the eye actually sees. A background with alpha is treated as sitting on the page's white background.",
    },
    {
      question: "Is the WCAG contrast ratio perfect?",
      answer:
        "The WCAG 2.x formula is the current standard but is known to misjudge some colour pairs (especially light text on dark backgrounds). The APCA model in the draft WCAG 3 aims to improve on it; until then WCAG 2.x remains the recognised measure for compliance.",
    },
  ],
};
