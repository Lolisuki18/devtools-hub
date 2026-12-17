import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Color Converter & Nearest Tailwind Shade",
  category: "Design",
  overview:
    "Enter a colour as HEX, RGB, HSL or OKLCH and the tool converts it to all four formats and lists the five nearest shades in the default Tailwind CSS v4 palette (for example sky-500). It helps when moving a colour from a design to a Tailwind class, or when rewriting a colour in OKLCH as Tailwind v4 and shadcn do. The palette is read straight from the tailwindcss package, and everything runs in your browser.",
  features: [
    {
      title: "Reads many syntaxes",
      description: "3, 4, 6 and 8-digit HEX with or without #, rgb() and rgba() in both the old comma style and the new slash style for opacity, hsl()/hsla(), and oklch(). Opacity is kept in every output format.",
    },
    {
      title: "Nearest Tailwind shade measured in OKLab",
      description: "Distance is measured in OKLab space, which matches human perception better than RGB distance. The result tells you how far off it is so you can decide between the Tailwind class and a custom colour.",
    },
    {
      title: "Handles colours outside sRGB",
      description: "OKLCH can describe colours an sRGB screen cannot show. Instead of clipping each channel, which shifts the hue, the tool lowers chroma until the colour fits, keeping lightness and hue, and tells you it did so.",
    },
  ],
  cheatsheet: {
    title: "Accepted colour syntaxes",
    description: "Examples of the same blue in each format.",
    headers: ["Format", "Example"],
    rows: [
      ["HEX", "#3b82f6 or #3b82f680"],
      ["RGB", "rgb(59 130 246) or rgb(59, 130, 246)"],
      ["HSL", "hsl(217 91% 60%)"],
      ["OKLCH", "oklch(62.3% 0.188 259.8)"],
    ],
  },
  faqs: [
    {
      question: "Why does the result differ slightly from another tool?",
      answer: "HEX and RGB are 8-bit integers, so values are rounded when converting from OKLCH or HSL, and converting back can be off by 1. The tool uses Björn Ottosson's standard OKLab formulas, the same ones CSS Color 4 applies.",
    },
    {
      question: "What distance is close enough to use the Tailwind colour directly?",
      answer: "Below about 2 the difference is almost invisible, and below 4 it is still very close. Above that, keep the custom colour or add a colour variable to your theme.",
    },
    {
      question: "What if my colour is not in the Tailwind palette?",
      answer: "The tool still returns the nearest shade. If your project has changed the Tailwind theme, use the OKLCH value from the result to declare the new colour rather than relying on the shade name.",
    },
  ],
};
