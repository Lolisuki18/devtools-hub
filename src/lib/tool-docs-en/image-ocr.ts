import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Image to Text (Client-side OCR)",
  category: "Artificial Intelligence (AI)",
  overview:
    "Optical character recognition (OCR) turns images containing writing, scanned documents, screenshots of source code or receipts into digital text you can search, edit and copy. Instead of sending images to cloud APIs that risk leaking personal data, Verdbench embeds Tesseract.js, the WebAssembly build of the well-known open-source Tesseract OCR engine developed by HP and Google. The whole pipeline, from binarising the image and extracting glyph outlines to language analysis, runs 100% in your browser's memory, giving full privacy and instant response.",
  features: [
    {
      title: "100% client-side through WebAssembly (Tesseract.js)",
      description:
        "Uses the Tesseract WASM engine compiled to run right in the browser. Not a single byte of image data leaves your machine, meeting the strictest data-protection requirements.",
    },
    {
      title: "Many languages, including Vietnamese and source code",
      description:
        "Provides in-depth language models for Vietnamese (vie) with full Unicode diacritics, English and code (eng), a bilingual model (eng+vie), Japanese (jpn), Chinese (chi_sim), French (fra) and German (deu).",
    },
    {
      title: "Paste a screenshot straight from the clipboard (Ctrl + V)",
      description:
        "Built for developers: take a screenshot of a terminal error, a code snippet or a document with the system shortcut, then press Ctrl+V to recognise it at once, with no intermediate file.",
    },
    {
      title: "Detailed progress and confidence score",
      description:
        "Shows the WebAssembly core loading state, the traineddata dictionary download progress and the recognition percentage in real time. Reports the average confidence score, word count, line count and run time.",
    },
    {
      title: "Built-in sample images and TXT export",
      description:
        "Includes sample images such as a Vietnamese retail receipt, a TypeScript snippet and a server specification so you can test it in one click.",
    },
  ],
  cheatsheet: {
    title: "What affects OCR accuracy, and how to optimise it",
    headers: ["Factor", "Best practice", "Result if not optimised"],
    rows: [
      [
        "Resolution and text height",
        "300 DPI or higher, letters at least 20-30 pixels tall",
        "A blurry image makes look-alike characters such as 'l', '1', 'I' or 'O', '0' easy to confuse",
      ],
      [
        "Contrast",
        "Sharp black text on a bright white background or the reverse, with no faint patterns",
        "Gradient or shadowed backgrounds break the strokes during binarisation",
      ],
      [
        "Skew angle",
        "Keep the document level with the image frame (skew < 2 degrees)",
        "A heavily tilted image makes the line scanner cut neighbouring lines wrongly",
      ],
      [
        "Recognition language",
        "Choose the matching language pack (for example 'eng+vie' for a bilingual receipt)",
        "A wrong language loses Vietnamese diacritics or produces junk characters",
      ],
      [
        "Image compression format",
        "Prefer lossless PNG or WebP images",
        "Heavily compressed JPEG adds noise (compression artifacts) and lowers the confidence score",
      ],
    ],
  },
  faqs: [
    {
      question: "Are the images or documents I load sent to a Verdbench server?",
      answer:
        "No. All image processing and the Tesseract.js engine run directly as WebAssembly in your browser's memory. Verdbench has no server that stores images or logs your data.",
    },
    {
      question: "How do I get the best accuracy for Vietnamese text with diacritics?",
      answer:
        "Choose the language 'Vietnamese (vie)' or 'English + Vietnamese (eng+vie)'. Make sure the image has enough resolution, even lighting, no blur from hand shake, and the text is level.",
    },
    {
      question: "Why does the first scan take a few seconds to start?",
      answer:
        "On the first run the browser has to download the WebAssembly core (~2MB) and the traineddata language file (~3-4MB for Vietnamese/English) from a CDN into its cache. After that they are cached, so later scans are almost instant.",
    },
    {
      question: "Can it recognise handwriting?",
      answer:
        "Tesseract is trained and tuned best for printed text, scanned documents, receipts and screenshots of source code. For highly cursive or irregular handwriting the accuracy can drop.",
    },
    {
      question: "Can I screenshot code or an error message and paste it to scan?",
      answer:
        "Yes. The tool is designed for developers. Take a screenshot (PrintScreen, Win+Shift+S on Windows or Cmd+Shift+4 on macOS), then press Ctrl+V on the Verdbench page. It loads the image from the clipboard and is ready to extract the text.",
    },
  ],
};
