import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "URL Slug Maker",
  category: "Text",
  overview:
    "A slug is the friendly text part of an address such as `/blog/cong-hoa-xa-hoi-chu-nghia-viet-nam`. This tool turns a title into a slug made only of unaccented letters, digits and hyphens: it removes Vietnamese diacritics (including đ), European accented letters, symbols and extra whitespace. Each input line produces one slug, so a whole list of titles converts in a single paste. Everything runs in your browser.",
  features: [
    {
      title: "Correct diacritic removal, including đ and special letters",
      description:
        "Letters such as `đ`, `ß`, `ø` and `ł` cannot be decomposed into a letter and a mark, so many libraries drop them. Here `Đường Nguyễn Huệ` becomes `duong-nguyen-hue` and `Straße` becomes `strasse`.",
    },
    {
      title: "Separator, length and stop words",
      description:
        "Choose `-`, `_` or `.`; keep case or lower-case everything; limit the length (cut at a word boundary, never mid-word); drop filler words such as `the`, `of` and `và` (compared without accents).",
    },
    {
      title: "Make multiple titles unique",
      description:
        "When several lines produce the same slug, turn on the unique option to append `-2`, `-3`… as content management systems do, avoiding clashing paths.",
    },
  ],
  cheatsheet: {
    title: "Conversion examples",
    description: "Input and result with the default settings:",
    headers: ["Title", "Slug"],
    rows: [
      ["Hello, World! It's 2026", "hello-world-it-s-2026"],
      ["Cà phê & sữa đá", "ca-phe-and-sua-da"],
      ["Crème brûlée à la façon", "creme-brulee-a-la-facon"],
      ["C# / .NET @ work", "c-net-work"],
    ],
  },
  faqs: [
    {
      question: "Why does `&` become \"and\" instead of being dropped?",
      answer:
        "Dropping `&` entirely loses meaning (`Tom & Jerry` becomes `tom-jerry`), whereas turning it into `and` keeps the sense and is the common approach in CMSs. If you do not want that, use the stop-word box with `and`.",
    },
    {
      question: "Should I change the slug of an already published post?",
      answer:
        "Avoid it: changing a slug changes the address, which affects old links and search ranking. If you must, add a 301 redirect from the old address to the new one.",
    },
    {
      question: "Does the slug support Chinese, Thai or Arabic?",
      answer:
        "No. The tool keeps only Latin letters and digits so the slug works everywhere. Letters from other scripts are dropped, so for those languages write the slug in Latin letters (a transliteration or English).",
    },
  ],
};
