import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Open Graph & SEO Previewer",
  category: "Text",
  overview:
    "A web page shared on Facebook or Twitter, or shown in Google search results, does not look exactly like the real page: these platforms read specific `<meta>` tags (Open Graph `og:*` tags, Twitter Card tags, the `description` tag) to build their own \"preview card\". The most common mistakes are titles and descriptions that are too long (cut off mid-sentence), forgetting an `og:image` of the right size, or not knowing exactly what Next.js Metadata API code to write. The Verdbench Open Graph & SEO Previewer solves all three: enter the metadata once and see an accurate CSS simulation on all three platforms, with colour-warning character counters when you pass the recommended limits, and ready-made code in both forms (plain HTML `<meta>` tags and the Next.js App Router `metadata` object) to paste straight into your project.",
  features: [
    {
      title: "Accurate simulation of 3 platforms in pure CSS",
      description:
        "The Google Search preview (blue title, domain breadcrumb, grey description), Facebook/LinkedIn (large og:image card) and Twitter (summary_large_image) are built with Tailwind CSS using each platform's real proportions, colours and typography, not static screenshots.",
    },
    {
      title: "Real-time colour-warning character counters",
      description:
        "Title and description are counted continuously with 3 colour levels (green: safe, yellow: near the limit, red: will be truncated), based on Google's common display limits (60 characters for the title, 160 for the description).",
    },
    {
      title: "Broken-image detection and 2 code formats",
      description:
        "If the image URL fails to load, the image frame switches to a clear skeleton state instead of staying blank or breaking the layout. The generated code has 2 tabs: plain HTML `<meta>` tags and a standard Next.js App Router `export const metadata: Metadata` object.",
    },
  ],
  cheatsheet: {
    title: "Recommended character limits and the role of each meta tag",
    description:
      "Going over these limits is not a technical error, but Google and social networks cut the text off with \"...\", losing important information at the end of the sentence:",
    headers: ["Meta tag", "Role", "Recommended limit"],
    rows: [
      ["title / og:title", "The title shown on the browser tab, in search results and in shared links", "~60 characters"],
      ["description / og:description", "The short text under the title", "~155-160 characters"],
      ["og:image", "The preview image shown on Facebook, LinkedIn and Twitter", "1200×630px recommended (1.91:1 ratio)"],
      ["twitter:card", "The Twitter card type: summary_large_image for a large image", "Fixed value, no character count"],
      ["canonical / og:url", "The canonical URL of the page, avoiding duplicate content when several URLs point to one page", "No character limit"],
    ],
  },
  faqs: [
    {
      question: "Why does Google not show the og:image in the Google Search preview?",
      answer:
        "Because standard organic Google results do not show an image unless the page has special structured data (schema.org) or is separately picked up by Google Images/Discover. og:image mainly serves sharing on social networks (Facebook, Twitter, LinkedIn, Zalo, Messenger...) and does not affect the ordinary search result layout, which is why the Google Search tab has no image.",
    },
    {
      question: "Why both the HTML `<meta>` code and the Next.js Metadata code? Is one not enough?",
      answer:
        "They serve different contexts: the HTML `<meta>` tags are for pasting straight into the `<head>` of a static page, a CMS or a non-Next.js framework. The `metadata` object is the Next.js App Router API (version 13+); Next.js generates the matching `<meta>` tags from it at build/render time and adds features such as `metadataBase` to resolve relative URLs automatically. Using the format that fits your framework avoids duplicate or conflicting declarations.",
    },
    {
      question: "Why do Facebook/LinkedIn sometimes not update the preview image even after I change og:image?",
      answer:
        "Facebook and LinkedIn cache each URL's Open Graph data for a while so they do not reload the metadata every time someone shares the link. After changing og:image or the title/description, use each platform's official debug tool (Facebook Sharing Debugger, LinkedIn Post Inspector) to force a re-crawl. This previewer simulates the result FROM the metadata you enter and does not reflect the cache that actually exists on those platforms.",
    },
    {
      question: "The image frame shows a skeleton even though I am sure the URL is right. Why?",
      answer:
        "Most likely CORS, or the image host blocks hotlinking (does not allow images to load from domains other than its own). The browser will then not show that image on any page outside the original domain, even if the URL is perfectly valid. Open the image URL directly in a new tab to confirm; if it loads there but not in the tool, it is almost certainly the host's CORS/hotlink-protection policy.",
    },
  ],
};
