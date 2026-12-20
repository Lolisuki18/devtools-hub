import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Content Security Policy (CSP) Builder",
  category: "Security",
  overview:
    "Content Security Policy (CSP) is one of the leading HTTP security defences. It lets a site owner state exactly which resources (JavaScript, CSS, images, iframes, API connections) may load and run in the user's browser. Without a CSP, or with a badly written one, a site is exposed to cross-site scripting (XSS), stealthy code injection and clickjacking. For sites that use or apply for Google AdSense, a correct CSP also helps reduce the risk of injected XSS code and of your pages being framed by others, both of which can distort the ads shown. The Verdbench CSP Builder gives you a visual interface, syntax checks and ready-to-use output for Next.js (headers/middleware), Nginx and the HTML <meta> tag.",
  features: [
    {
      title: "Visual and 100% client-side",
      description:
        "Toggle standard keywords such as 'self', 'none' and 'unsafe-inline' and add custom domains as chips, without memorising the semicolon-separated syntax.",
    },
    {
      title: "Many output formats",
      description:
        "Instantly generate a raw HTTP header, a Next.js config (next.config.js), Next.js Middleware, an Nginx block or an HTML <meta> tag with one click.",
    },
    {
      title: "Security rating",
      description:
        "The policy is scored from A+ to F against OWASP guidance, warning about risky settings such as 'unsafe-eval', the '*' wildcard or a missing default-src fallback.",
    },
  ],
  cheatsheet: {
    title: "Content Security Policy directives reference",
    description:
      "What each core CSP directive controls, with a safety recommendation:",
    headers: ["CSP directive", "What it controls", "Safety recommendation"],
    rows: [
      [
        "default-src",
        "Fallback policy for all fetch resource types",
        "[check] Set to 'self' to block every foreign source",
      ],
      [
        "script-src",
        "Sources allowed to run JavaScript",
        "[warn] Limit to trusted domains and avoid 'unsafe-eval'",
      ],
      [
        "style-src",
        "Sources for CSS stylesheets and inline styles",
        "[check] 'self' with 'unsafe-inline' (needed for Tailwind/CSS-in-JS)",
      ],
      [
        "img-src",
        "Sources for images, SVG and icons",
        "[check] 'self' data: https: (allows CDN images and base64 avatars)",
      ],
      [
        "connect-src",
        "Endpoints allowed for fetch(), XHR and WebSocket",
        "[check] 'self' plus the specific third-party API domains",
      ],
      [
        "font-src",
        "Sources for @font-face fonts",
        "[check] 'self' https: data: (allows Google Fonts / Typekit)",
      ],
      [
        "frame-src",
        "Pages that may be embedded with <iframe>",
        "[check] Name them explicitly (for example Google Ads, YouTube, Stripe)",
      ],
      [
        "frame-ancestors",
        "Which sites MAY embed this site (anti-clickjacking)",
        "[check] 'none' (fully prevents clickjacking)",
      ],
      [
        "object-src",
        "Legacy plugins (Flash, Java applets, ActiveX)",
        "[check] Always 'none' to remove that code-execution surface",
      ],
      [
        "base-uri",
        "Restricts the URL in the <base> tag",
        "[check] Set to 'self' so attackers cannot change the base URL",
      ],
    ],
  },
  faqs: [
    {
      question: "Why does CSP matter for a site running Google AdSense?",
      answer:
        "AdSense expects a safe, trustworthy place to show ads. If your site is hit by injected XSS code, or is framed on another page to trick users into clicking, the ads and clicks can be distorted and put your account at risk. Check Google's current AdSense policies. A correct CSP protects the ad slots, blocks sneaky iframe embedding (clickjacking) and makes sure AdSense scripts load only from the allowed origins.",
    },
    {
      question: "What is the difference between Enforce and Report-Only?",
      answer:
        "Enforce mode (Content-Security-Policy) blocks any resource that violates the policy immediately. Report-Only mode (Content-Security-Policy-Report-Only) lets resources load as normal but records the violation in the console or sends it to a reporting endpoint. When you first roll out CSP on a large site, start in Report-Only to discover every needed source without breaking the interface.",
    },
    {
      question: "How do I set up CSP in the Next.js App Router without hydration errors?",
      answer:
        "In the Next.js App Router you have two approaches. First, configure headers() in 'next.config.js' (allowing 'unsafe-inline' in style-src so hydration styles work). Second, and safest, use Next.js Middleware to generate a random nonce (number used once) for each request, add it to the CSP script-src and pass it to RootLayout through the x-nonce header.",
    },
    {
      question: "Why are 'unsafe-eval' and 'unsafe-inline' flagged as unsafe?",
      answer:
        "'unsafe-eval' lets the browser turn text into runnable code (through eval() or new Function()). An attacker can use that to turn a small string-injection bug into full code execution. Likewise, 'unsafe-inline' allows script in HTML attributes (onclick, onload), removing the ability to tell the developer's code from an attacker's payload.",
    },
    {
      question: "Can a <meta http-equiv=\"Content-Security-Policy\"> tag fully replace the HTTP header?",
      answer:
        "Not entirely. The <meta> tag is handy for static sites and SPAs where you cannot touch the web server, but some of the most important directives, such as 'frame-ancestors' (anti-clickjacking), 'report-uri' and 'sandbox', are ignored by browsers when set in a <meta> tag. For the best protection, always prefer sending CSP as a real HTTP response header from the server or proxy.",
    },
  ],
};
