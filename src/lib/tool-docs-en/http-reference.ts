import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "HTTP Status & Header Reference",
  category: "Data",
  overview:
    "When debugging an API you constantly need to remember the difference between 401 and 403, 301 and 308, or `Cache-Control` and `ETag`. This tool gathers more than 60 HTTP status codes and more than 40 common headers into one searchable reference: type a code, a name or a keyword from the description to filter, and click the icon to copy. The data is bundled with the app, so it works offline too.",
  features: [
    {
      title: "Instant search",
      description:
        "Type `404`, `redirect`, `cache` or a phrase from the description in English or Vietnamese to filter at once. Quick filters by 1xx–5xx class or by request/response headers.",
    },
    {
      title: "Clear explanations with examples",
      description:
        "Each status code has a description of its meaning and when to use it; each header comes with a realistic example value (Cache-Control, Content-Security-Policy, CORS, HSTS...).",
    },
    {
      title: "One-click copy",
      description:
        "Quickly copy `404 Not Found` or `Content-Type: application/json; charset=utf-8` into documentation, tests or code review. You can share a link with the search term you typed.",
    },
  ],
  cheatsheet: {
    title: "Which status code for common situations",
    description: "Pairs of codes that are often confused when designing an API:",
    headers: ["Situation", "Code to use", "Note"],
    rows: [
      ["Not logged in / bad token", "401 Unauthorized", "Include the WWW-Authenticate header"],
      ["Logged in but not allowed", "403 Forbidden", "Unlike 401, the identity is known"],
      ["Resource created successfully", "201 Created", "Include the Location header"],
      ["Deleted successfully, no content returned", "204 No Content", "No response body"],
      ["Submitted data breaks a business rule", "422 Unprocessable Content", "400 for bad syntax, 422 for bad semantics"],
      ["Rate limit exceeded", "429 Too Many Requests", "Include Retry-After"],
      ["Permanent redirect that keeps the method", "308 Permanent Redirect", "301 may turn POST into GET"],
    ],
  },
  faqs: [
    {
      question: "When do I use 401 and when 403?",
      answer:
        "Use 401 when the client is not authenticated or its credentials are invalid (the user needs to sign in again). Use 403 when the server knows who you are but you lack permission for that resource; signing in again will not fix it.",
    },
    {
      question: "How do 301, 302, 307 and 308 differ?",
      answer:
        "301 and 308 are permanent redirects, 302 and 307 are temporary. The 307/308 pair must keep the request method and body, whereas with 301/302 browsers in practice often turn POST into GET.",
    },
    {
      question: "Does the list cover every code and header?",
      answer:
        "It is a quick reference to the common codes and headers based on the IETF RFCs (RFC 9110 and related), not the whole IANA registry. For custom headers (X-...), see the documentation of the service you use.",
    },
  ],
};
