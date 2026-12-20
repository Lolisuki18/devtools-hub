import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Number, Storage & Colour Converter",
  category: "Data",
  overview:
    "Three conversions that come up again and again in programming, gathered in one tool: converting number bases (binary, octal, decimal, hexadecimal), converting storage units (KB versus KiB) and converting colour formats (HEX, RGB, HSL, OKLCH). Integers use `BigInt`, so there is no loss of precision above 2^53; storage is computed with integer arithmetic so there are no floating-point errors; and OKLCH colours use the standard OKLab matrix of Björn Ottosson, a perceptually uniform colour format that modern CSS already supports.",
  features: [
    {
      title: "Number bases with big integers",
      description:
        "Enter in any base (BIN/OCT/DEC/HEX, accepting the prefixes 0x, 0b, 0o, a minus sign and underscores) and see all four forms at once, exact even for 64-bit values and beyond.",
    },
    {
      title: "SI and IEC storage side by side",
      description:
        "1 GB = 1000 MB while 1 GiB = 1024 MiB. The table shows both systems together so you see at once why a \"512 GB\" drive gives the operating system only about 476 GiB; results are rounded to 6 decimal places.",
    },
    {
      title: "Colour across HEX, RGB, HSL and OKLCH",
      description:
        "Paste any format (including `oklch(62.8% 0.2577 29.23)` or a CSS colour name such as `rebeccapurple`) and get all four back, with a colour preview and copy buttons.",
    },
  ],
  cheatsheet: {
    title: "SI and IEC: two ways to count storage",
    description: "Binary prefixes (IEC) use powers of 1024 to avoid confusion with the decimal (SI) prefixes:",
    headers: ["SI unit", "Value", "IEC unit", "Value"],
    rows: [
      ["KB", "1,000 B", "KiB", "1,024 B"],
      ["MB", "1,000,000 B", "MiB", "1,048,576 B"],
      ["GB", "10^9 B", "GiB", "1,073,741,824 B"],
      ["TB", "10^12 B", "TiB", "1,099,511,627,776 B"],
    ],
  },
  faqs: [
    {
      question: "Why use BigInt instead of Number for base conversion?",
      answer:
        "JavaScript's Number is a 64-bit float, so it represents integers exactly only up to 2^53. For larger values (64-bit IDs, hashes, memory addresses) Number rounds silently. BigInt gives exact results for integers of any size.",
    },
    {
      question: "How does OKLCH differ from HSL, and why use it?",
      answer:
        "HSL is not perceptually uniform: two colours with the same lightness L in HSL can look very different in brightness (yellow versus blue). OKLCH has perceptually uniform lightness, which makes smoother palettes and gradients; CSS Color Level 4 supports it, and Tailwind v4 uses it for the default palette.",
    },
    {
      question: "Why can a colour converted back from OKLCH be off by 1 RGB unit?",
      answer:
        "The transform through OKLCH rounds coefficients, so converting to 8-bit RGB can be off by ±1. A colour outside the sRGB gamut (too saturated) is clipped to the nearest boundary value.",
    },
  ],
};
