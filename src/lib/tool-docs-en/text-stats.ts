import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Word & Character Counter (Text Statistics)",
  category: "Text",
  overview:
    "Paste text to see at once the number of characters, words, sentences, paragraphs, lines and UTF-8 bytes, plus estimated reading and speaking time and the most frequent words. It helps when writing meta descriptions, titles, tweets, commit messages, or strings with a length limit in a database or API. A line processor (sort, de-duplicate, remove blank lines…) is included. Everything runs in your browser and the text is not sent anywhere.",
  features: [
    {
      title: "Counts characters the way people see them",
      description:
        "Combined accented letters, emoji with a skin tone and family emoji count as one character (by Unicode grapheme boundaries) instead of several as JavaScript's `.length` does. The UTF-8 byte count is shown separately to check against column limits or payload size.",
    },
    {
      title: "Correct words for Vietnamese and many languages",
      description:
        "Uses the browser's word segmenter, so punctuation is not counted as words and a four-word Vietnamese greeting gives 4 words. The most frequent words ignore case and skip single-letter words.",
    },
    {
      title: "Line processing",
      description:
        "Sort A→Z or Z→A in natural order (`item2` before `item10`), remove duplicate lines (keeping the first), drop blank lines, trim whitespace or reverse the order. The line-ending style (LF or CRLF) is preserved.",
    },
  ],
  cheatsheet: {
    title: "Common length limits",
    description: "A few reference points (check them against the service you use):",
    headers: ["Where", "Limit", "Unit"],
    rows: [
      ["Title tag (SEO)", "~60", "characters (Google truncates by pixel width)"],
      ["Meta description", "~155", "characters"],
      ["First line of a commit message", "50 (recommended)", "characters"],
      ["VARCHAR(255) in MySQL", "255", "characters (not bytes, depending on the charset)"],
      ["Tweet / short post", "280", "characters (CJK counts double)"],
    ],
  },
  faqs: [
    {
      question: "Why is the character count different from JavaScript's `.length`?",
      answer:
        "`.length` counts UTF-16 units, so an emoji or a combined accented letter can count as 2 or more. This tool counts the characters a user sees (graphemes). The UTF-8 byte count is shown separately because that is what counts toward storage limits.",
    },
    {
      question: "How is reading time calculated?",
      answer:
        "The word count is divided by an average speed: 200 words per minute for silent reading and 130 words per minute for speaking. It is only an estimate, and Vietnamese or technical text is usually read more slowly.",
    },
    {
      question: "Is the text I paste saved?",
      answer:
        "The browser only remembers the content on your own machine so it can reopen it next time (you can clear it with the Clear saved data button in the sidebar). Nothing is sent to a server.",
    },
  ],
};
