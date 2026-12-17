import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "QR Code Reader",
  category: "Encoding",
  overview:
    "Have a QR code in a screenshot or an image file and want to know what is inside without opening it on your phone? This tool reads a QR code from an image you drag in, choose or paste (Ctrl+V), then shows the real content before you do anything with it. Everything runs in your browser, and the image is not uploaded anywhere.",
  features: [
    {
      title: "Read from an upload, drag and drop, or paste",
      description:
        "Supports every image format the browser can read (PNG, JPEG, WebP, GIF, SVG…). Large images are scaled down to at most 1600 px on the long edge before scanning to be faster, and inverted codes (light on a dark background) can still be read.",
    },
    {
      title: "Automatic content-type detection",
      description:
        "Tells links, Wi-Fi networks (name, security, hidden network, with the password masked), email (recipient, subject, body), phone numbers and plain text apart, and always shows the raw data so you can compare.",
    },
    {
      title: "Dangerous link warning",
      description:
        "Only http/https links get an open button (with `noopener noreferrer`). `javascript:` or `data:` links get a warning and no open button, because unknown QR codes are a common scam vector (quishing).",
    },
  ],
  cheatsheet: {
    title: "Content formats inside a QR code",
    description: "A QR code holds only text; scanner apps use the prefix to decide the action:",
    headers: ["Prefix", "Example", "Action when scanned"],
    rows: [
      ["https://", "https://example.com", "Open the web page"],
      ["WIFI:", "WIFI:T:WPA;S:NetworkName;P:password;;", "Offer to join the Wi-Fi network"],
      ["mailto:", "mailto:a@b.co?subject=Hello", "Compose a new email"],
      ["tel:", "tel:+84901234567", "Open the dialer"],
    ],
  },
  faqs: [
    {
      question: "Why does the tool not find a code in my image?",
      answer:
        "Usually because the image is blurry, the code is too small compared with the whole image, it lacks a white border around it, or the contrast is low. Try cropping close to the code, taking a sharper photo or enlarging the image before uploading.",
    },
    {
      question: "Can I scan with the camera?",
      answer:
        "Not yet. Verdbench deliberately disables camera access in the site's security policy so that no tool can switch on your camera. Take a photo or a screenshot and upload that image.",
    },
    {
      question: "Can a QR code contain malware?",
      answer:
        "A QR code holds only text, but that text can be a link to a phishing page. The tool only reads and displays, and opens nothing by itself, so you can check the real address before deciding whether to visit it.",
    },
  ],
};
