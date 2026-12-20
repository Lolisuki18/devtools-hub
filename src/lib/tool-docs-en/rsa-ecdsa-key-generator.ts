import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "RSA / ECDSA Key Generator",
  category: "Security",
  overview:
    "Generate an RSA (2048, 3072, 4096-bit), ECDSA (P-256, P-384, P-521) or Ed25519 key pair right in the browser with WebCrypto. The output includes the public and private keys as PEM (SPKI and PKCS#8), as JWK, an OpenSSH public-key line for authorized_keys and an SSH fingerprint matching `ssh-keygen -lf`. The keys never leave the page: nothing is stored, sent or put in a share link.",
  features: [
    {
      title: "Seven key types",
      description: "RSA 2048/3072/4096-bit (PKCS#1 v1.5 signatures with SHA-256), ECDSA on P-256/P-384/P-521 and Ed25519 where the browser supports it. If not, you get a clear message instead of a cryptic error.",
    },
    {
      title: "Many export formats",
      description: "Standard PEM (`BEGIN PUBLIC KEY`, `BEGIN PRIVATE KEY`), JWK for use with JWT/JWKS, and a one-line OpenSSH key (`ssh-rsa`, `ecdsa-sha2-nistp256`, `ssh-ed25519`) with an optional comment.",
    },
    {
      title: "Private key protected from accidents",
      description: "The private key is masked by default and shown only when you click. The tool deliberately has no share button and does not save to localStorage, so the key is lost when you reload the page.",
    },
    {
      title: "Cross-check with other tools",
      description: "Paste the public PEM into the PEM Decoder tool to see the key type, size and SHA-256 fingerprint, or use `openssl pkey -pubin -in ... -text` to compare.",
    },
  ],
  cheatsheet: {
    title: "Which key type to choose",
    description: "Suggestions for common cases.",
    headers: ["Type", "Key size", "Use when"],
    rows: [
      ["Ed25519", "256 bit", "SSH and modern signatures, fast and small (if the target system supports it)"],
      ["ECDSA P-256", "256 bit", "JWT ES256, TLS, SSH, wide compatibility"],
      ["ECDSA P-384 / P-521", "384 / 521 bit", "Compliance requirements for a higher security level"],
      ["RSA 2048", "2048 bit", "The minimum for legacy systems, JWT RS256"],
      ["RSA 3072 / 4096", "3072 / 4096 bit", "Long-term durability or regulatory needs; slower to generate"],
    ],
  },
  faqs: [
    {
      question: "Are keys generated here secure?",
      answer: "Keys are generated with the browser's cryptographic random generator (`crypto.subtle.generateKey`) with no server involved, so they suit development keys, testing or personal SSH. For very high-value keys such as a root CA or a release-signing key, generate them on a dedicated machine or HSM.",
    },
    {
      question: "Why is the private key not exported as RSA PRIVATE KEY (PKCS#1)?",
      answer: "WebCrypto exports only PKCS#8, the common format for every key type, which most modern tools can read. If you need PKCS#1, convert with `openssl rsa -in key.pem -traditional`.",
    },
    {
      question: "How do I use the SSH key I just created?",
      answer: "Save the private key to a file (for example `id_ed25519`), run `chmod 600` on it, then add the public OpenSSH line to `~/.ssh/authorized_keys` on the target machine. Support for PKCS#8 private keys depends on the OpenSSH version and the key type; if ssh rejects the file, check the documentation for your version or convert the key with OpenSSL.",
    },
  ],
};
