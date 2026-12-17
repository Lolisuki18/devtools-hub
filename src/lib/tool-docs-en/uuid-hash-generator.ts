import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "UUID/ULID & Hash Generator",
  category: "Data",
  overview:
    "Primary keys, unique identifiers and cryptographic hashes are core building blocks of database design, password security and file integrity checks. This Verdbench tool is an all-in-one kit: it bulk-generates UUID v4 (random), UUID v7 (time-ordered, ideal for B-tree databases) and ULID (26 Crockford Base32 characters), and computes hashes instantly (MD5, SHA-1, SHA-256, SHA-384, SHA-512) for both text and dragged-in files using the native Web Crypto API.",
  features: [
    {
      title: "Latest UUID v7 (RFC 9562)",
      description:
        "Combines a 48-bit Unix millisecond timestamp with 74 random bits, giving primary keys a natural time order and cutting B-tree index fragmentation by up to 50% in MySQL and PostgreSQL.",
    },
    {
      title: "100% client-side file hashing",
      description:
        "Drag in any file to compute a SHA-256/MD5 checksum right in the browser without uploading it, which keeps confidential documents completely safe.",
    },
    {
      title: "Bulk generation (up to 500 IDs)",
      description:
        "Flexible formatting options: upper or lower case, with or without hyphens, wrapped in braces `{...}`, or Base64-encoded identifiers.",
    },
  ],
  cheatsheet: {
    title: "In-depth comparison: UUID v4 vs UUID v7 vs ULID vs hashing",
    description:
      "A guide to choosing the identifier type and hash algorithm for your system architecture:",
    headers: ["Identifier / algorithm", "Length", "Sortable", "Main technical strength", "Recommended use"],
    rows: [
      [
        "UUID v4 (RFC 4122)",
        "128 bit (36 hex characters)",
        "No (fully random)",
        "Simple, supported by default in every language.",
        "Random tokens, temporary transaction/session IDs.",
      ],
      [
        "UUID v7 (RFC 9562)",
        "128 bit (36 hex characters)",
        "Yes (millisecond order)",
        "B-tree friendly, minimises page splits.",
        "Primary keys in PostgreSQL, MySQL, CockroachDB.",
      ],
      [
        "ULID (Crockford Base32)",
        "128 bit (26 ASCII characters)",
        "Yes (millisecond order)",
        "Shorter than a UUID, no hyphens, URL-safe.",
        "Post IDs, public URLs, distributed systems.",
      ],
      [
        "SHA-256 (Web Crypto)",
        "256 bit (64 hex characters)",
        "Not applicable (hash)",
        "Cryptographic security, strong collision resistance (NIST).",
        "File checksums, digital signatures, blockchain hashes.",
      ],
      [
        "MD5 (legacy checksum)",
        "128 bit (32 hex characters)",
        "Not applicable (hash)",
        "Extremely fast to compute, but broken.",
        "Only for checking downloaded file integrity; never for passwords.",
      ],
    ],
  },
  faqs: [
    {
      question: "Why is UUID v7 better than UUID v4 as a database primary key?",
      answer:
        "UUID v4 is fully random. When you write continuously to a database with a B-tree index (such as InnoDB in MySQL or a B-tree in PostgreSQL), the random values scatter across the whole index tree. That causes index fragmentation and constant B-tree page splits, cutting write speed by 30-50%. UUID v7 starts with a timestamp, so new records are always inserted sequentially at the end of the index, improving write speed and cache memory use.",
    },
    {
      question: "What is the real-world collision probability of UUID v4?",
      answer:
        "UUID v4 has 122 random bits (2^122 possibilities, about 5.3 x 10^36 values). To have a 50% chance of at least one collision, your system would have to generate about 2.71 quintillion (2.71 x 10^18) UUIDs. Put differently, even generating 1 billion UUIDs per second continuously for 85 years, the chance of a single collision is still about one in a billion.",
    },
    {
      question: "Is hashing a large file in the browser safe, and does it use a lot of RAM?",
      answer:
        "Verdbench uses the HTML5 FileReader API to read the file locally as a byte array (ArrayBuffer) and passes it straight to the browser's Web Crypto API. The file is never uploaded to the internet. Processing is quick and memory is released as soon as hashing finishes.",
    },
    {
      question: "How is a hash function different from encryption?",
      answer:
        "A hash function is one-way: you can easily turn text into a hash, but mathematically you cannot turn the hash back into the original text. Encryption is two-way: data is encrypted with a secret key and can be decrypted intact with the matching key.",
    },
  ],
};
