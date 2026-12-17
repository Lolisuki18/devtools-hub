import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "ID Toolkit",
  category: "Data",
  overview:
    "Two common jobs with identifiers: generating a safe short ID, and reading an unfamiliar ID to see what it is. Generate mode creates NanoID (custom length and alphabet, with a collision estimate) and KSUID. Inspect mode accepts UUID, ULID, KSUID, MongoDB ObjectId and Snowflake and reports the type and creation time. Everything runs in your browser, with randomness from crypto.getRandomValues.",
  features: [
    {
      title: "Unbiased NanoID",
      description: "Each character is chosen uniformly: random bytes above the largest multiple of the alphabet size are rejected instead of reduced with a modulo, so no character appears more often than another. Built-in alphabets: default, hex, digits, readable (without 0 O 1 l I) and custom.",
    },
    {
      title: "Collision estimate",
      description: "Using the birthday problem, the tool tells you roughly how many IDs give a 1% chance of a collision and how many years that takes at the rate you enter, so you can pick a safe length.",
    },
    {
      title: "KSUID",
      description: "27 base62 characters made of a 4-byte timestamp (seconds since 2014-03-05) and 16 random bytes, sortable by time.",
    },
    {
      title: "Inspect many ID types at once",
      description: "UUID v1, v6 and v7 carry a time; v4 and v3/v5 do not, and the tool says so rather than inventing one. ULID, KSUID, ObjectId and Snowflake (Twitter/X, Discord) all reveal their creation time. Paste several IDs, one per line.",
    },
  ],
  cheatsheet: {
    title: "Recognising IDs",
    description: "Text form of each ID type.",
    headers: ["Type", "Form", "Contains a time"],
    rows: [
      ["UUID", "8-4-4-4-12 hex characters", "v1, v6, v7"],
      ["ULID", "26 Crockford base32 characters", "48-bit milliseconds"],
      ["KSUID", "27 base62 characters", "32-bit seconds since 2014"],
      ["ObjectId", "24 hex characters", "4-byte Unix seconds"],
      ["Snowflake", "15 to 20 digits", "41-bit milliseconds from a custom epoch"],
      ["NanoID", "21 characters by default", "No"],
    ],
  },
  faqs: [
    {
      question: "Why can a Snowflake be read as two different times?",
      answer: "Twitter/X and Discord use the same Snowflake structure but different epochs (2010 and 2015). The tool shows the most plausible reading and lists the other so you can check it against where the ID came from.",
    },
    {
      question: "How long should a NanoID be?",
      answer: "The default 21 characters (126 bits) matches UUID v4 for collision safety. For numeric-only IDs or small alphabets, the collision estimate shows how much longer you need.",
    },
    {
      question: "Should I use a time-sortable ID as a primary key?",
      answer: "Usually yes, because inserts into a B-tree are nearly sequential and fragment far less than UUID v4. The DB PK Calculator shows the concrete size difference. Note that a time-sortable ID reveals when it was created.",
    },
  ],
};
