import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: ".gitignore Generator",
  category: "Text",
  overview:
    "Pick templates for the languages, frameworks, IDEs, operating systems and tools you use, and the tool combines them into one tidy .gitignore file, one commented block per template. Duplicate lines across templates are dropped, and you can add your own lines at the end to override. The templates are bundled, so the tool works fully offline and calls no API.",
  features: [
    {
      title: "30+ common templates",
      description: "Node.js, Python, Java, Kotlin, Go, Rust, .NET, PHP, Ruby, Swift, Dart, C/C++; Next.js, Vite, Angular, Nuxt, Django, Laravel, Rails, Spring Boot; VS Code, JetBrains, Visual Studio, Vim, Eclipse; macOS, Windows, Linux; .env, logs, Docker, Terraform and secret keys.",
    },
    {
      title: "Merge and de-duplicate",
      description: "Templates are joined in the order you pick them. A line that already appeared in an earlier template is not repeated, and the status bar tells you how many lines were dropped.",
    },
    {
      title: "Custom lines override at the end",
      description: "The custom section always goes last. The last rule that matches a path wins, so `!keep-this-file` here overrides every template above it.",
    },
    {
      title: "Copy, download and share",
      description: "Copy to the clipboard, download as a `.gitignore` file, or share a link containing your selected templates.",
    },
  ],
  cheatsheet: {
    title: ".gitignore syntax",
    description: "The rules that cause the most confusion.",
    headers: ["Pattern", "Meaning", "Example"],
    rows: [
      ["name", "Matches the name at any directory level", "secret.txt"],
      ["/name", "Matches only at the root", "/build"],
      ["name/", "Matches directories only", "logs/"],
      ["*.ext", "Any file with that extension", "*.log"],
      ["**/name", "At any level, written explicitly", "**/temp"],
      ["!name", "Negation: bring the file back under tracking", "!.env.example"],
      ["# ...", "Comment", "# build output"],
    ],
  },
  faqs: [
    {
      question: "I already committed the file, and adding it to .gitignore did not stop it being tracked. Why?",
      answer: "Right: .gitignore only applies to untracked files. Run `git rm --cached <file>` (or `git rm -r --cached <directory>`) and commit so Git stops tracking it; the file stays on disk.",
    },
    {
      question: "Why does `!.env.example` have no effect?",
      answer: "Git cannot bring a file back if its parent directory is ignored. The .env template here uses `.env.*` and then `!.env.example` for a file in the same directory, which works; if you ignore a whole directory you must ignore its contents with `dir/*` instead of `dir/`.",
    },
    {
      question: "Should lock files such as package-lock.json go in .gitignore?",
      answer: "Usually not. Lock files let everyone install the same versions. Only libraries published as packages for others to install (a Dart package's `pubspec.lock`, a Rust library's `Cargo.lock`) commonly ignore them.",
    },
  ],
};
