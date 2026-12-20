import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Password & Passphrase Generator",
  category: "Security",
  overview:
    "Passwords people invent usually follow patterns an attacker can guess; a good password must be truly random. This tool uses `crypto.getRandomValues`, the browser's cryptographic random generator, with rejection sampling so every character has an equal probability. You can generate a character password or a passphrase of several memorable words, and see its strength as bits of entropy and an estimated cracking time. Everything is local: no password is sent anywhere, written into a share link or saved; only the settings (length, character groups…) are remembered.",
  features: [
    {
      title: "Controlled random passwords",
      description:
        "Length 4–128, toggle lowercase, uppercase, digits and symbols; an option to exclude look-alike characters (`l 1 I O 0`). A password always contains at least one character from every enabled group, so it passes ordinary password rules.",
    },
    {
      title: "Memorable yet strong passphrases",
      description:
        "Joins 3–12 random words from a list of 535 short English words (about 9 bits per word), with an optional separator, capitalised first letters and an added digit. Six words give about 54 bits and eight words about 72 bits.",
    },
    {
      title: "Real strength measurement",
      description:
        "Shows entropy (bits), a rating from very weak to very strong and an average cracking time assuming 10 billion guesses per second. Generate 1, 5 or 10 passwords at once, show or hide them and copy each line.",
    },
  ],
  cheatsheet: {
    title: "How much entropy is enough?",
    description: "The higher the bits of entropy, the more guesses are needed (each extra bit doubles it):",
    headers: ["Entropy", "Level", "Use for"],
    rows: [
      ["< 28 bits", "Very weak", "Should not be used"],
      ["28–49 bits", "Weak", "Low-risk accounts with limited login attempts"],
      ["50–71 bits", "Fair", "Ordinary accounts when the password is hashed properly"],
      ["72–99 bits", "Strong", "Email, banking, source-code hosting"],
      ["≥ 100 bits", "Very strong", "Encryption keys, a password manager's master password"],
    ],
  },
  faqs: [
    {
      question: "Are passwords stored or sent anywhere?",
      answer:
        "No. They exist only in the browser tab's memory. Share links and local storage hold only the settings (length, character groups…), never a generated password.",
    },
    {
      question: "Why is a passphrase safe when the word list is public?",
      answer:
        "Kerckhoffs's principle: security comes from the random choice, not from keeping the algorithm or the list secret. An attacker who knows the list still has to try every combination; with 6 words out of 535 that is about 2.4×10¹⁶ combinations.",
    },
    {
      question: "Should I choose a character password or a passphrase?",
      answer:
        "A character password gives more entropy per character, which suits a password manager that fills it in for you. A passphrase is easy to remember and type, which suits a master password, disk encryption or Wi-Fi. Whichever you pick, use a separate password for every service.",
    },
    {
      question: "Can I trust the estimated cracking time?",
      answer:
        "It is a point of comparison, not a promise: it assumes the attacker has obtained the hash and tries 10 billion passwords per second on specialised hardware. Slow hashing algorithms (bcrypt, Argon2) make the real figure far larger; weak hashes such as MD5 can be faster.",
    },
  ],
};
