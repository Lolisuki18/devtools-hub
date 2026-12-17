import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "shadcn/ui Theme Builder",
  category: "Design",
  overview:
    "shadcn/ui defines an application's whole colour palette through HSL CSS variables (such as --background, --primary, --muted) read by Tailwind CSS. Tuning these 19 variables by hand for both light and dark mode, so they are harmonious and keep readable contrast (WCAG AA), is slow and error-prone. The Verdbench Theme Builder solves this: choose a single primary colour and the tool does the maths in HSL space (rotating hue, adjusting saturation and lightness) to generate every remaining token (card, popover, secondary, muted, accent, destructive, border, ring) for both light and dark modes, and automatically checks and corrects text/background contrast to meet accessibility standards.",
  features: [
    {
      title: "A theme from one colour",
      description:
        "Pick the HEX of the primary colour and the algorithm derives the other 19 CSS variables from its hue, so you need not mix colours by hand.",
    },
    {
      title: "WCAG AA contrast ensured automatically",
      description:
        "Each background/text pair (especially primary and destructive) is checked with the W3C luminance algorithm; if it falls short of 4.5:1, lightness is nudged away from the \"dead grey\" zone until it passes.",
    },
    {
      title: "Live preview and instant code export",
      description:
        "A sample dashboard built from real shadcn/ui components (Button, Card, Badge, Input, Switch) reacts at once to colour, radius or light/dark changes, with no need to rebuild the app.",
    },
  ],
  cheatsheet: {
    title: "Structure of the generated CSS variables",
    description:
      "The whole theme is exported as a standard shadcn/ui @layer base block (classic Tailwind v3/v4), in raw HSL format (not wrapped in hsl()) to stay compatible with any tailwind.config that already uses hsl(var(--token)):",
    headers: ["Variable group", "Role", "How it is derived"],
    rows: [
      [
        "--background / --foreground",
        "Page background and main text",
        "Keeps the primary's hue at very low saturation (nearly neutral)",
      ],
      [
        "--primary / --primary-foreground",
        "Buttons and main emphasis elements",
        "The HEX colour you chose, with lightness adjusted to reach contrast",
      ],
      [
        "--secondary / --muted / --accent",
        "Secondary backgrounds, hover states, low-emphasis areas",
        "Same hue as primary, high lightness (light) or low (dark), decreasing saturation",
      ],
      [
        "--destructive",
        "Dangerous actions (delete, cancel)",
        "A fixed red hue (independent of primary), adjusted to stay readable",
      ],
      [
        "--border / --input / --ring",
        "Borders, input frames, focus ring",
        "Light neutral (light) / dark (dark); --ring reuses the primary colour",
      ],
      [
        "--radius",
        "Corner roundness across the system",
        "Taken directly from the Radius slider (0 – 2rem)",
      ],
    ],
  },
  faqs: [
    {
      question: "Why does the tool output \"222.2 84% 4.9%\" instead of \"hsl(222.2, 84%, 4.9%)\"?",
      answer:
        "That is shadcn/ui's original convention: the CSS variable stores only the three components H S% L%, and your tailwind.config or globals.css wraps it with hsl(var(--primary)) when used. Keeping this format lets you paste the block straight into an existing shadcn/ui project without any changes.",
    },
    {
      question: "Does the destructive colour (delete/danger button) change with the primary I choose?",
      answer:
        "No. Following shadcn/ui's convention, --destructive keeps a fixed red tone whatever the primary is, because it is a universal warning colour users already recognise. The tool only adjusts that red's lightness so contrast stays sufficient.",
    },
    {
      question: "How does \"Zinc/Neutral base\" differ from \"Default\" in the style variant option?",
      answer:
        "Default keeps a little tint of the primary colour in neutral surfaces such as --card, --border and --muted, which feels more unified and warmer. Zinc/Neutral base removes that tint entirely and puts the neutral surfaces on a pure grey scale (like shadcn/ui's original Zinc theme), leaving only the primary coloured, which suits a minimal, focused design taste.",
    },
    {
      question: "How does the tool calculate contrast to \"ensure accessibility\"?",
      answer:
        "For each solid background (such as the primary button), the tool uses the WCAG 2.0 relative-luminance formula to compute the contrast ratio of that background against white and black text, then picks the text colour with the higher ratio. If even the best ratio is below 4.5:1 (AA for normal text), it gradually raises or lowers the background's lightness (keeping hue and saturation) until it passes, so the generated theme is always readable.",
    },
    {
      question: "Can I use this theme with a Tailwind v4 (OKLCH) project?",
      answer:
        "The exported CSS uses the classic HSL format, which fits shadcn/ui projects on Tailwind v3, or v4 configured the old way (colour variables as raw HSL strings). If your project uses @theme inline with colour variables as full oklch() functions, wrap the value in hsl(...) when assigning it, for example: --primary: hsl(222.2 47.4% 11.2%);.",
    },
  ],
};
