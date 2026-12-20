import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "SVG to React Component (SVG to TSX)",
  category: "Design",
  overview:
    "Pasting an SVG file (exported from Figma, Illustrator or an icon library) directly into JSX makes the compiler complain at once, because SVG uses plain HTML/XML syntax (`class`, `stroke-width`, `fill-rule`...) while JSX requires camelCase (`className`, `strokeWidth`, `fillRule`). Renaming every attribute by hand, wrapping the component, adding prop types and removing the redundant `xmlns` is repetitive work in every React project. The Verdbench SVG to React Component tool automates the whole process with a small hand-written XML parser (no dependence on DOMParser or the full Node.js @svgr/core), so it runs smoothly 100% in the browser: paste the SVG code, choose options (TypeScript, React Native, component name) and get a ready-to-use `.tsx` component you can copy or download.",
  features: [
    {
      title: "Converts HTML/XML attributes to proper JSX",
      description:
        "Automatically renames more than 70 classic SVG attributes (class → className, stroke-width → strokeWidth, fill-rule → fillRule, xlink:href → xlinkHref or href...) and converts a string `style=\"...\"` into a valid JSX object literal `style={{ ... }}`.",
    },
    {
      title: "A ready-to-use, typed component",
      description:
        "Tick \"TypeScript\" to also generate a props interface extending SVGProps<SVGSVGElement> (or SvgProps for React Native), and the root element always gets `{...props}` so the component accepts any custom prop from the caller (override width, className, onClick...).",
    },
    {
      title: "Both web and React Native",
      description:
        "Tick \"React Native\" to turn every tag into the matching react-native-svg component (svg→Svg, path→Path, circle→Circle...) and generate an import with only the tags actually used in that SVG.",
    },
  ],
  cheatsheet: {
    title: "Common SVG → JSX attribute conversions",
    description:
      "A few classic HTML/SVG attributes that most often cause an \"Unknown DOM property\" error when pasted into JSX without renaming:",
    headers: ["SVG attribute", "JSX name", "Note"],
    rows: [
      ["class", "className", "The same rule JSX applies to ordinary HTML tags"],
      ["stroke-width", "strokeWidth", "Every hyphenated presentation attribute becomes camelCase"],
      ["fill-rule / clip-rule", "fillRule / clipRule", "Common in icons that use clip paths"],
      ["xlink:href", "xlinkHref (or href if xmlns is removed)", "A namespaced attribute; React maps it to a single camelCase word"],
      ["style=\"fill:red\"", "style={{ fill: \"red\" }}", "An inline CSS string must become an object literal, not stay a string"],
    ],
  },
  faqs: [
    {
      question: "Why does the tool not use the browser's DOMParser to parse the SVG?",
      answer:
        "Because Verdbench pre-renders many pages on the server at build time for SEO, and DOMParser exists only in a browser environment, so calling it at build time would fail the build. The tool uses its own regex-based tokenizer that behaves the same on server and browser, which is build-safe and avoids shipping a heavy XML parser library.",
    },
    {
      question: "Why not use @svgr/core directly, the standard library many other tools use?",
      answer:
        "@svgr/core is designed to run in Node.js (it uses Babel to generate the AST and code), not to be bundled for the browser; bringing it into the client bundle would drag in many unnecessary dependencies, against Verdbench's lightweight 100% client-side principle. A small hand-written XML parser is enough to handle ordinary icon SVGs correctly without the bundle-size cost.",
    },
    {
      question: "Why does the root element always get `{...props}` even if I have no attribute called props?",
      answer:
        "That is the standard convention for reusable icon components: `{...props}` lets the caller pass (or override) any attribute, such as `width`, `height`, `className`, `onClick` or `aria-label`, without you declaring each prop by hand. Because it is placed last in the attribute list, values passed in from outside always take priority over the defaults taken from the original SVG.",
    },
    {
      question: "Does React Native mode work with every kind of SVG?",
      answer:
        "The tool has built-in mapping for about 25 of the most common SVG tags to the right react-native-svg components (Path, Circle, Rect, G, Defs, LinearGradient...). For rarer tags (especially the fe* filter group such as feGaussianBlur and feColorMatrix, which react-native-svg supports only poorly), it capitalises the first letter as a reasonable guess, but check the react-native-svg documentation before using it for complex SVGs with filter effects.",
    },
  ],
};
