import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "QR Code Generator",
  category: "Encoding",
  overview:
    "A QR code is the fastest way to move a link, Wi-Fi details or an email address from a screen to a phone. This tool creates QR codes right in your browser, through no server, so you can encode even a Wi-Fi password without worrying about a leak. The result downloads as SVG (vector, sharp at any print size) or PNG.",
  features: [
    {
      title: "Five ready-made content types",
      description:
        "Free text, a link (adds `https://` when missing), Wi-Fi (`WIFI:T:WPA;S:name;P:password;;` with the characters `;` `,` `:` `\"` `\\` escaped correctly), email (`mailto:` with subject and body) and a phone number (`tel:`).",
    },
    {
      title: "Adjust error correction, margin and colours",
      description:
        "Choose the error-correction level L/M/Q/H, the margin width, the PNG size (128 to 2048 px) and the code/background colours. If the contrast is too low for a scanner to read, the tool warns you at once.",
    },
    {
      title: "Wi-Fi password protection",
      description: "The Wi-Fi password is never saved to browser storage or put in a share link, and it is masked in the code data view.",
    },
  ],
  cheatsheet: {
    title: "QR error-correction levels",
    description: "The higher the level, the more damage the code survives but the less data it can hold:",
    headers: ["Level", "Maximum recovery", "Use when"],
    rows: [
      ["L", "about 7%", "Shown on a screen, long content"],
      ["M", "about 15%", "The default for most cases"],
      ["Q", "about 25%", "Print that may get dirty or scratched"],
      ["H", "about 30%", "Codes with a logo on top or stuck up outdoors"],
    ],
  },
  faqs: [
    {
      question: "Why do I get a content-too-long error?",
      answer:
        "A QR code holds at most about 2,900 bytes at error-correction level L, and less at higher levels. Shorten the content (for example use a short link), or lower the error-correction level.",
    },
    {
      question: "What if my QR code will not scan?",
      answer:
        "The most common causes are low contrast or a code lighter than its background, a margin that is too small, or printing too small for the amount of data. Use a dark code on a light background, keep a margin of at least 2 modules and try a higher error-correction level or a bigger print size.",
    },
    {
      question: "Does a QR code expire?",
      answer:
        "No. It is a static code: the information sits in the image itself, so it depends on no service and never expires. On the other hand, if the link inside points to a page that has been deleted, the code will still scan but the page will be gone.",
    },
  ],
};
