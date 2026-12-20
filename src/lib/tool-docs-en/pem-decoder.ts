import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "PEM & Certificate Decoder",
  category: "Security",
  overview:
    "TLS certificates are usually stored as PEM, a base64 block between `-----BEGIN CERTIFICATE-----` and `-----END CERTIFICATE-----`. This tool reads the ASN.1 DER structure inside and shows what developers most often need to check: subject, issuer, validity period, the list of domain names (SAN), key algorithm and size, intended usage and the SHA-256/SHA-1 fingerprints. Everything is processed in your browser with Web Crypto and nothing is sent anywhere.",
  features: [
    {
      title: "Open PKCS#12 files (.p12 / .pfx)",
      description:
        "Choose a file and enter its password; the tool verifies the integrity code (MAC) and decrypts the certificates right in the browser, placing them in the input box for detailed viewing and chain checking. Private keys are only counted, with their key type, and are never shown, stored or put in a share link; the password is not stored either. Supports PBES2 encryption (PBKDF2 + AES) as written by OpenSSL 3, Java and modern Windows. Old files using 3DES/RC2 cannot be decrypted in the browser, and the tool shows the openssl command to convert them.",
    },
    {
      title: "Certificate chain check",
      description:
        "With two or more certificates, the tool orders them from leaf to root and checks name and key-ID links, validity, the CA flag, keyCertSign and pathLength. Signatures are not verified, and missing intermediate certificates are not fetched from the network.",
    },
    {
      title: "Full X.509 certificate details",
      description:
        "Shows Subject, Issuer, serial number, version, signature algorithm, the validity period with a valid or expired status and days remaining, and marks self-signed certificates.",
    },
    {
      title: "Key extensions pre-decoded",
      description:
        "Subject Alternative Names (DNS, IP, email, URI), Basic Constraints (CA and chain depth), Key Usage, Extended Key Usage, Subject/Authority Key ID, plus the names of any other extensions in the certificate.",
    },
    {
      title: "Public key and fingerprints",
      description: "Shows the key type (RSA with bit size and exponent, EC with the curve name, Ed25519) and computes SHA-256 and SHA-1 fingerprints matching `openssl x509 -fingerprint` for comparison.",
    },
    {
      title: "Multiple PEM blocks and private-key warning",
      description:
        "Paste a whole chain (leaf, intermediate, root) and each one becomes a card. A `PRIVATE KEY` block is not decoded, only flagged with a warning, and is never stored or put in a share link.",
    },
  ],
  cheatsheet: {
    title: "Common PEM labels",
    description: "The BEGIN line tells you what kind of data is inside:",
    headers: ["Label", "Content", "This tool"],
    rows: [
      ["CERTIFICATE", "An X.509 certificate", "Fully decoded"],
      ["CERTIFICATE REQUEST", "A CSR sent to a CA", "Subject, key, signature algorithm, requested SANs, fingerprint"],
      ["PUBLIC KEY / RSA PUBLIC KEY", "An SPKI or PKCS#1 public key", "Algorithm, size/curve, fingerprint (matches openssl)"],
      ["PRIVATE KEY / RSA PRIVATE KEY / EC PRIVATE KEY", "A private key", "Warning only, not decoded"],
    ],
  },
  faqs: [
    {
      question: "Is it safe to paste a certificate here?",
      answer:
        "A certificate is public data, so it is very safe, and the tool also runs entirely in your browser. A real private key, however, should never be pasted into any website. If you pasted one by accident, click Clear, and regenerate the key if you suspect it was exposed.",
    },
    {
      question: "Why is the 'expired' status calculated from my computer's clock?",
      answer:
        "A browser has no way to know the exact time other than the system clock. If your clock is off, the validity status may be wrong. Validity times are always shown in UTC.",
    },
    {
      question: "Does it check the trust chain or the signature?",
      answer:
        "No. The tool only reads and displays the certificate contents; it does not verify signatures, the CA chain or revocation status (CRL/OCSP). For a full check use `openssl verify` or a real browser.",
    },
  ],
};
