import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Image ↔ Base64",
  category: "Encoding",
  overview:
    "Embedding a small image straight into HTML, CSS, email or JSON as a Data URI saves a network request; conversely, when you receive a long Base64 string from an API or a log, you want to know what image it is. This tool converts an image to Base64 in ready-to-paste forms (Data URI, plain Base64, an `<img>` tag, CSS `background-image`, Markdown, JSON) and decodes a Base64 string back to an image for preview and download. The file type is detected from the first \"magic\" bytes rather than trusting the declared type, so a string with the wrong declared type is still handled correctly. Everything happens in your browser, and your image is never uploaded anywhere.",
  features: [
    {
      title: "Image → Base64 in many output formats",
      description:
        "Drop or choose an image (PNG, JPEG, GIF, WebP, AVIF, SVG, BMP, ICO, up to 10 MB). Preview with pixel size, original size versus Base64 size, and copy or download each output format. Very long strings are shortened only for display; copy and download are always complete.",
    },
    {
      title: "Base64 → Image",
      description:
        "Paste a Data URI, an `<img src=\"data:…\">` snippet, a CSS `url(data:…)` or a plain Base64 string (including URL-safe, missing `=`, or with line breaks). The tool detects the real file type, warns when it differs from the declared one, previews it and downloads it with the right extension.",
    },
    {
      title: "Private and safe",
      description:
        "No network request is sent. The share link carries only the Base64 string you pasted in the decode direction, and an image picked from your computer is never put in a link or local storage.",
    },
  ],
  cheatsheet: {
    title: "Common file signatures (magic bytes)",
    description: "The tool relies on these first bytes to recognise the file type, even when the declared MIME type is wrong:",
    headers: ["Type", "First bytes (hex)", "Base64 usually starts with"],
    rows: [
      ["PNG", "89 50 4E 47 0D 0A 1A 0A", "iVBORw0KGgo"],
      ["JPEG", "FF D8 FF", "/9j/"],
      ["GIF", "47 49 46 38", "R0lGOD"],
      ["WebP", "52 49 46 46 … 57 45 42 50", "UklGR"],
      ["SVG (text)", "3C 73 76 67 (\"<svg\")", "PHN2Zy"],
      ["PDF", "25 50 44 46", "JVBERi"],
    ],
  },
  faqs: [
    {
      question: "When should I use a Data URI for an image?",
      answer:
        "For very small images (icons, blurred placeholders under a few KB), because Base64 grows by about 33% and the browser does not cache it separately. Larger images are better as separate files so they can be compressed, cached and loaded in parallel.",
    },
    {
      question: "Why is the Base64 string larger than the original image?",
      answer:
        "Base64 represents every 3 bytes with 4 ASCII characters, so the size grows by about 33%. The tool shows the exact increase for your image.",
    },
    {
      question: "My Base64 string does not show an image. Why?",
      answer:
        "The string may be truncated, contain stray characters, or not be an image at all (for example a PDF or other binary data). The tool will report \"invalid\", or tell you the detected file type and still let you download it even when it cannot preview it.",
    },
    {
      question: "Does an SVG containing a script run?",
      answer:
        "No. The image is shown with an `<img>` tag, where browsers do not execute scripts in SVG. Still, be careful when embedding untrusted SVG into your own page.",
    },
  ],
};
