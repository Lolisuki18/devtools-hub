import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "cURL to Code (Fetch, Axios, HttpClient, Dio, Requests)",
  category: "Data",
  overview:
    "A cURL (Client URL) command is the universal way to describe HTTP requests in API documentation, and it is the default when you click 'Copy as cURL' in the Network tab of Chrome/Firefox DevTools or in Postman. The Verdbench cURL to Code tool instantly turns a complex cURL command (with headers, authorization token, cookies, query parameters and multipart form data) into idiomatic API-calling code for 6 popular languages and libraries: JavaScript/TypeScript (Fetch API and Axios), C# (.NET HttpClient), Dart/Flutter (Dio and Http) and Python (Requests).",
  features: [
    {
      title: "Smart cURL parsing",
      description:
        "Automatically separates and highlights the HTTP method (GET, POST, PUT, DELETE), the target URL, query parameters, headers and request body.",
    },
    {
      title: "Sensitive data protection (token masking)",
      description:
        "A toggle hides or shows Bearer tokens and API keys, handy for screen recordings, livestreams or sharing code without leaking secrets.",
    },
    {
      title: "Live query-parameter editor",
      description:
        "Lets you switch query parameters on and off or edit them in the summary table, and updates the code in real time.",
    },
  ],
  cheatsheet: {
    title: "Mapping cURL flags to code",
    description:
      "Reference between common cURL options and how they appear in code:",
    headers: ["cURL flag", "Full name", "What it does", "In code (Fetch / Axios / Python)"],
    rows: [
      ["-X, --request", "HTTP Method", "Sets the HTTP method of the request", 'method: "POST" / requests.post()'],
      ["-H, --header", "HTTP Header", "Adds a header (Content-Type, Auth...)", 'headers: { "Authorization": "Bearer ..." }'],
      ["-d, --data", "Request Body", "Sends POST data (JSON, urlencoded)", 'body: JSON.stringify(data) / json=data'],
      ["-F, --form", "Multipart Form", "Sends data together with files (file upload)", "FormData() / files={'file': open(...)}"],
      ["-u, --user", "Basic Auth", "Sends a username and password for authentication", 'headers: { "Authorization": "Basic " + btoa(...) }'],
      ["-k, --insecure", "Allow Insecure", "Skips SSL/TLS certificate verification", "rejectUnauthorized: false / verify=False"],
      ["-L, --location", "Follow Redirects", "Follows 3xx redirects automatically", 'redirect: "follow" / allow_redirects=True'],
    ],
  },
  faqs: [
    {
      question: "Why does a cURL command work in the terminal but its Fetch version fails with a CORS error on the web?",
      answer:
        "cURL runs at the operating-system level (the terminal), so it is not bound by the browser's Same-Origin Policy (SOP). When `fetch()` runs in a browser, the browser sends a preflight check (a CORS OPTIONS request). If the API server does not return an `Access-Control-Allow-Origin` header that allows your origin, the browser blocks the response to protect the user.",
    },
    {
      question: "How do I quickly copy a cURL command from Chrome?",
      answer:
        "Press F12 to open Chrome DevTools, switch to the **Network** tab, trigger the API call on the page, right-click the request, choose **Copy**, then **Copy as cURL (bash)**. Paste it straight into Verdbench to get the code.",
    },
    {
      question: "What is the difference between --data, --data-raw and --data-binary in cURL?",
      answer:
        "`--data` (or `-d`) sends the data and strips newline characters. `--data-raw` sends the string as is, without special handling of '@'. `--data-binary` preserves every byte, including binary characters and line breaks, which matters for multi-line JSON payloads or files.",
    },
    {
      question: "Why is IHttpClientFactory recommended over new HttpClient() in C#?",
      answer:
        "Creating `new HttpClient()` for every request can exhaust sockets under load, because sockets stay in TIME_WAIT before they are released. `IHttpClientFactory` manages the lifetime of `HttpMessageHandler`s, reuses connections efficiently and prevents port exhaustion.",
    },
  ],
};
