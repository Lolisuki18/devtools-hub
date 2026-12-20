import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Primary Key & B-Tree Storage Calculator",
  category: "Data",
  overview:
    "Choosing a primary key is one of the most important architectural decisions in relational database design. A poor choice can make storage grow 2 to 3 times, drop B-Tree page density from 90% to 65% through page splitting, and overflow the RAM buffer pool into a disk I/O bottleneck. This tool provides a deterministic model that compares BIGINT (8 bytes), UUID v7 (16 bytes, time-ordered), ULID and UUID v4 (random) on the two typical storage architectures: PostgreSQL (8KB heap tables) and MySQL InnoDB (16KB clustered-index tables).",
  features: [
    {
      title: "B-Tree fragmentation and page-split simulation",
      description:
        "Models the drop in page fill factor from 90% to about 65% caused by the random 50/50 page splits of UUID v4, compared with the sequential tail appends of UUID v7 and BIGINT.",
    },
    {
      title: "PostgreSQL vs MySQL InnoDB architecture",
      description:
        "Shows the difference between PostgreSQL heap tables (secondary indexes hold only a 6-byte CTID pointer) and InnoDB clustered-index tables (every secondary index must duplicate the whole primary key).",
    },
    {
      title: "Index size and tree depth forecast",
      description:
        "Calculates the number of leaf pages, non-leaf pages and the B-Tree depth to estimate the maximum disk reads per primary-key lookup.",
    },
    {
      title: "Buffer pool RAM estimate and cache-miss risk",
      description:
        "Measures the minimum RAM needed to keep the whole index set and hot data in memory, warning of performance loss from cache eviction.",
    },
  ],
  cheatsheet: {
    title: "Detailed comparison of primary key formats",
    description:
      "Core technical properties of the common primary key formats:",
    headers: [
      "Primary key type",
      "Storage size",
      "B-Tree write pattern",
      "B-Tree depth (10M rows)",
      "ID security (anti-scraping)",
      "Best suited for",
    ],
    rows: [
      [
        "BIGINT AUTO_INCREMENT",
        "8 bytes",
        "100% sequential (0% page splits)",
        "3 levels",
        "Poor (leaks record counts)",
        "Internal tables, logs, analytics, single-node systems",
      ],
      [
        "UUID v7 (RFC 9562)",
        "16 bytes",
        "Millisecond-sequential (almost 0% splits)",
        "3-4 levels",
        "Very safe (74 bits of entropy)",
        "The gold standard for SaaS, public APIs, microservices",
      ],
      [
        "ULID",
        "16 bytes (or 26 Base32 characters)",
        "Millisecond-sequential (almost 0% splits)",
        "3-4 levels",
        "Very safe (80 bits of entropy)",
        "Systems that need short, URL-friendly IDs",
      ],
      [
        "UUID v4 (16B binary)",
        "16 bytes",
        "Random (50-70% page splits)",
        "4 levels",
        "Very safe (122 bits of entropy)",
        "Only for small tables (< 500,000 rows)",
      ],
      [
        "UUID v4 (36B text string)",
        "36 bytes",
        "Fully random (worst case)",
        "4-5 levels",
        "Very safe (122 bits of entropy)",
        "Anti-pattern! Refactor to UUID v7 right away",
      ],
    ],
  },
  faqs: [
    {
      question: "Why does inserting random keys such as UUID v4 cause B-Tree page splits?",
      answer:
        "A B-Tree keeps keys in sorted order. When you insert a sequential key (BIGINT or UUID v7), the new key always lands at the end of the rightmost leaf page. When the page is full, the database simply allocates a new page at the end and keeps writing at nearly 100% fill. With random UUID v4, the new record falls into the middle of any leaf page. When that page is full the system must split it in two (a 50/50 page split) and move half the data to a new page, so average fill drops to about 65% (or ln(2) ≈ 69.3%), wasting 35% of disk space and fragmenting the cache.",
    },
    {
      question: "What is the clustered-index trap of MySQL InnoDB with string primary keys?",
      answer:
        "In MySQL InnoDB the table itself is a clustered index organised by the primary key. Unlike PostgreSQL (where a secondary index holds only a 6-byte physical CTID pointer), in InnoDB EVERY secondary index must store a copy of the primary key in its leaf nodes to look up the original row. If your primary key is a `VARCHAR(36)` or `CHAR(36)` UUID v4, every row in every secondary index grows by 36 bytes! With 5 secondary indexes and 10 million rows, you waste over 1.8 GB just on repeated UUID string copies.",
    },
    {
      question: "How does UUID v7 fix the weaknesses of UUID v4?",
      answer:
        "Standardised in RFC 9562 in 2024, UUID v7 uses a clever 128-bit layout: the first 48 bits are a Unix timestamp in milliseconds, followed by 74 bits of random entropy and 6 bits of version data. Thanks to the 48 time bits at the front, UUID v7 is monotonically sortable. Inserted into a B-Tree it behaves like BIGINT with an almost 0% page-split rate, yet keeps all the benefits of UUIDs: globally distributed generation (distributed, lock-free) and no collisions.",
    },
    {
      question: "What is the 'German Tank Problem' (data leak) of BIGINT AUTO_INCREMENT?",
      answer:
        "In World War II the Allies accurately estimated German tank production from the sequential serial numbers of captured parts. In the same way, if you expose auto-increment BIGINTs in a public API (for example `https://api.example.com/orders/18520`), a competitor can place 2 orders a week apart and subtract the IDs to learn your exact order volume and growth rate, or script a crawl of your whole customer list.",
    },
    {
      question: "Why store UUIDs as binary (16 bytes) instead of text (36 bytes)?",
      answer:
        "A standard UUID string such as `550e8400-e29b-41d4-a716-446655440000` takes 36 ASCII bytes on disk, yet 128 bits is only 16 bytes of binary. Using the native `UUID` type in PostgreSQL or `BINARY(16)` in MySQL saves 20 bytes per record and in every node of the B-Tree, raising the tree's fanout and reducing the number of levels.",
    },
  ],
};
