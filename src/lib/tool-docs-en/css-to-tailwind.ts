import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "CSS to Tailwind Converter",
  category: "Design",
  overview:
    "When you move a design or an existing piece of plain CSS (from Figma dev mode, an older project or a snippet found online) into a Tailwind CSS project, you usually have to look up each property in the Tailwind cheatsheet by hand, which is repetitive and easy to get wrong across the spacing, font-size and border-radius scales. The Verdbench CSS to Tailwind Converter automates this: paste a block of declarations (or a whole rule with a selector) and it parses every property/value pair and maps it to the matching Tailwind class on the default scale (spacing, typography, border-radius...). Anything that does not fit the standard scale falls back to the arbitrary value/property syntax (`[property:value]`), so no CSS declaration is silently dropped.",
  features: [
    {
      title: "Maps onto Tailwind's default scale",
      description:
        "Common px/rem values for spacing (margin, padding, gap), font-size and border-radius are converted to the exact Tailwind tokens (for example 16px → 4, 8px → 2) instead of guessed, using the base scale of 1 unit = 0.25rem.",
    },
    {
      title: "Nothing is dropped, thanks to arbitrary values",
      description:
        "Any property or value without a standard mapping (an arbitrary HEX colour, a complex box-shadow, a rare property) becomes valid Tailwind arbitrary value/property syntax (`text-[#1a1a1a]`, `[mask-type:alpha]`) with a clear warning, rather than being skipped.",
    },
    {
      title: "3 output formats: class string, HTML, JSX",
      description:
        "View the result as a plain class string for any framework, or already wrapped in `<div class=\"...\">` (HTML) / `<div className=\"...\">` (JSX) to paste straight into a component.",
    },
  ],
  cheatsheet: {
    title: "Supported CSS property groups",
    description:
      "The tool maps the most common properties used when building interfaces directly; properties outside this list are still output with the arbitrary property syntax:",
    headers: ["Group", "Typical CSS properties", "Conversion example"],
    rows: [
      [
        "Layout",
        "display, flex-direction, align-items, justify-content, gap, position, overflow, z-index",
        "display: flex; align-items: center; → flex items-center",
      ],
      [
        "Spacing",
        "margin, padding (shorthand and per side), width, height",
        "padding: 16px 24px; → py-4 px-6",
      ],
      [
        "Typography",
        "font-size, font-weight, color, text-align, line-height, text-transform",
        "font-size: 14px; font-weight: 600; → text-sm font-semibold",
      ],
      [
        "Border & Background",
        "border (shorthand), border-radius, border-color, background-color",
        "border-radius: 8px; → rounded-lg",
      ],
      [
        "Other",
        "opacity, box-shadow, grid-template-columns, cursor",
        "grid-template-columns: repeat(3, 1fr); → grid-cols-3",
      ],
    ],
  },
  faqs: [
    {
      question: "How are arbitrary HEX/RGB colours handled, given that Tailwind has its own palette?",
      answer:
        "An arbitrary HEX code (for example #3b82f6) does not necessarily match a shade in Tailwind's default palette exactly, and guessing the nearest shade could shift the colour away from the design. So the tool uses the arbitrary value syntax, which is exact: `text-[#3b82f6]` or `bg-[#3b82f6]`, keeping the original colour value 100%.",
    },
    {
      question: "How are shorthand margin/padding values (4 values) handled?",
      answer:
        "The tool follows the CSS rules: 1 value applies to all 4 sides (→ p-4), 2 values mean vertical/horizontal (→ py-* px-*), and 4 values (top, right, bottom, left) are split into 4 separate classes (pt-, pr-, pb-, pl-) because Tailwind has no combined class for four different sides.",
    },
    {
      question: "Why do some output classes look odd, in the form `[property:value]`?",
      answer:
        "That is Tailwind's official \"arbitrary property\" syntax (supported since v3.1), used when a CSS property has no matching Tailwind class at all (rare properties or values off the scale). Instead of discarding the declaration, the tool outputs it in valid form so you lose nothing, along with a warning that it deserves a manual look.",
    },
    {
      question: "Can I paste a whole CSS rule with a selector (for example `.card { ... }`)?",
      answer:
        "Yes. If it detects { and }, the tool takes only the declarations inside the first pair of braces and ignores the selector, so you can paste a rule copied from the browser DevTools without deleting the selector first.",
    },
  ],
};
