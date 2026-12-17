import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "chmod Calculator",
  category: "Security",
  overview:
    "Unix file permissions have three classes (owner, group, others) and three permissions (read, write, execute), usually written in octal such as `755` or in symbolic form such as `rwxr-xr-x`. Converting between them in your head is error-prone, and one wrong number (the infamous `chmod 777`) can open a security hole. This tool lets you tick permission boxes, converts both ways between the two notations, supports the special setuid/setgid/sticky bits, generates the `chmod` command and warns about risky settings.",
  features: [
    {
      title: "Two-way sync between checkboxes, octal and symbolic",
      description:
        "Edit any one of them — the checkboxes, a number like `755` or a string like `rwxr-xr-x` (with or without the leading file-type character shown by `ls -l`) — and the other two update immediately.",
    },
    {
      title: "Special bits: setuid, setgid, sticky",
      description:
        "Shows the correct four-digit form (`4755`, `1777`) and the `s`, `S`, `t`, `T` symbols following `ls` conventions, telling apart the cases with and without the execute bit.",
    },
    {
      title: "Ready-to-use command and safety warnings",
      description:
        "Generates `chmod 755 file.txt` (with an optional `-R`, and quoting when the path has special characters) and warns when others can write or when setuid, setgid or the sticky bit is used.",
    },
  ],
  cheatsheet: {
    title: "Commonly used permission levels",
    description: "Each octal digit is the sum of read (4) + write (2) + execute (1):",
    headers: ["Octal", "Symbolic", "Used for"],
    rows: [
      ["644", "rw-r--r--", "Regular files: owner can write, everyone can read"],
      ["755", "rwxr-xr-x", "Directories and executable scripts"],
      ["600", "rw-------", "SSH private keys, secret files"],
      ["700", "rwx------", "Directories only the owner may access (~/.ssh)"],
      ["1777", "rwxrwxrwt", "Shared directories such as /tmp (sticky bit)"],
    ],
  },
  faqs: [
    {
      question: "Why should I avoid chmod 777?",
      answer:
        "777 grants read, write and execute to every user on the machine. Any other process or compromised account can modify or replace your files. There is almost always a safer fix: set the right owner/group with `chown` and use 644/755 (or 664/775 when the group needs to write).",
    },
    {
      question: "What does the execute permission (x) mean on a directory?",
      answer:
        "For a directory, `x` means \"enter\" (access the entries inside and `cd`), while `r` means listing the contents. A directory with `r` but no `x` lets you see file names but not reach the files; that is why directories normally use 755, not 644.",
    },
    {
      question: "When are sticky, setuid and setgid used?",
      answer:
        "The sticky bit on a directory (such as /tmp) lets only a file's owner delete or rename it. setuid/setgid on an executable runs the program with the owner's or group's privileges (for example `passwd`); they are security-sensitive, so use them only when really needed and with trusted programs.",
    },
  ],
};
