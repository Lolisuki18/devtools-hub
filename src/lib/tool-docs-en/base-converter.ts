import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Number Base Converter",
  category: "Encoding",
  overview:
    "Convert an integer between binary, octal, decimal, hexadecimal and any base from 2 to 36. The tool uses arbitrary-precision integers (BigInt), so values beyond 2^53 such as 64-bit IDs, hashes and keys keep every digit. It also shows two's complement and reads a bit pattern as a signed number, which helps when debugging bit flags, file permissions, network masks and binary data.",
  features: [
    {
      title: "Exact with very large numbers",
      description:
        "JavaScript floating-point numbers are not used, so 2^64 or a 30-digit number converts digit for digit and converts back to the original value.",
    },
    {
      title: "Reads prefixes and separators",
      description:
        "Type `0xff`, `0b1010` or `0o17` and the base is taken from the prefix. Underscores and spaces (as in `1111_0000` or `1 000 000`) are ignored, and a minus sign is accepted.",
    },
    {
      title: "Two's complement and signed bit patterns",
      description:
        "Shows two's complement at the smallest width (8, 16, 32 or 64 bits) that holds the value. In the other direction, paste a hex pattern such as `ff` and choose a width to see whether it is -1 at 8 bits or 255 at 16 bits.",
    },
  ],
  cheatsheet: {
    title: "Common values",
    description: "A few landmarks for quick comparison:",
    headers: ["Decimal", "Hex", "Binary", "Meaning"],
    rows: [
      ["255", "ff", "1111 1111", "Largest value of an unsigned byte"],
      ["-1", "ff (8 bit)", "1111 1111", "Two's complement of 1 at 8 bits"],
      ["493", "1ed", "1 1110 1101", "File mode 0755 (octal)"],
      ["2147483647", "7fffffff", "…", "INT32_MAX"],
      ["9007199254740991", "1fffffffffffff", "…", "JavaScript Number.MAX_SAFE_INTEGER"],
    ],
  },
  faqs: [
    {
      question: "Why are decimal fractions not supported?",
      answer:
        "This tool is for integers only, because a fractional part does not have the same finite form in every base (0.1 in decimal repeats forever in binary). To see how real numbers are stored, use a dedicated IEEE 754 viewer.",
    },
    {
      question: "What is two's complement and why is -1 equal to ff?",
      answer:
        "Two's complement is how computers store signed integers: a negative number -n is stored as 2^w - n, where w is the number of bits. At 8 bits, -1 is 256 - 1 = 255 = ff. The same bit pattern can mean 255 or -1 depending on whether you treat it as signed, so the tool lets you read it both ways.",
    },
    {
      question: "Which characters does base 36 use?",
      answer:
        "The digits 0-9 followed by the letters a-z (a is 10, z is 35); input is case-insensitive. Base 36 is often used to shorten numeric IDs into short strings.",
    },
  ],
};
