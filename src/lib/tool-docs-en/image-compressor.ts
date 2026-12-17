import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "WebP / AVIF Image Compressor",
  category: "Design",
  overview:
    "Images usually make up most of a web page's weight, and converting from PNG/JPEG to WebP or AVIF can cut size considerably with little visible difference. Instead of uploading your image to a third-party service, this tool decodes the image, resizes it (if you want) and re-encodes it with the browser's own `canvas`, so your image, even an internal one or a sensitive document, never leaves your machine.",
  features: [
    {
      title: "Several output formats",
      description:
        "Export to WebP, AVIF, JPEG or PNG. The tool detects when the browser cannot encode the requested format (for example AVIF in many browsers) and says so instead of silently giving a different result.",
    },
    {
      title: "Adjust quality and size",
      description:
        "A 1–100 quality slider for lossy formats, plus a maximum long-edge field to scale the image down proportionally. Results update instantly, showing the size before and after and the percentage saved.",
    },
    {
      title: "Visual comparison and download",
      description:
        "The original and the compressed image are shown side by side (with a checkerboard background for transparent images). Download with a file name carrying the -compressed suffix and the right extension.",
    },
  ],
  cheatsheet: {
    title: "Which format to choose",
    description: "Quick guidance by image type and browser support:",
    headers: ["Format", "Suited to", "Browser support"],
    rows: [
      ["WebP", "Photos and web graphics in general; supports transparency", "Most modern browsers"],
      ["AVIF", "Smallest size at the same quality", "Widely displayed, but encoding via canvas is limited"],
      ["JPEG", "Photos, maximum compatibility", "Everywhere (no transparency)"],
      ["PNG", "Screenshots, logos, graphics that must keep exact pixels", "Everywhere (lossless)"],
    ],
  },
  faqs: [
    {
      question: "Why did I choose AVIF and get PNG?",
      answer:
        "Encoding AVIF with canvas.toBlob is available only in some browsers. When unsupported, the browser falls back to PNG; the tool notices and shows a warning. Try WebP or JPEG if you need a small image.",
    },
    {
      question: "Is my image uploaded to a server?",
      answer:
        "No. The file is read with createImageBitmap, drawn on a canvas and re-encoded entirely in browser memory. Verdbench has no backend, so there is nowhere for your image to go.",
    },
    {
      question: "Why is a compressed PNG sometimes larger than the original?",
      answer:
        "PNG is lossless, so the browser has no quality slider to reduce it; if the original was already optimised with a dedicated tool, the result may be larger. Try WebP/JPEG or reduce the image size.",
    },
  ],
};
