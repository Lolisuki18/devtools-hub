/** Builds a .gitignore from a catalogue of common templates. Pure and offline: the templates are bundled below. */

export type TemplateGroup = "language" | "framework" | "ide" | "os" | "tool";

export interface GitignoreTemplate {
  id: string;
  name: string;
  group: TemplateGroup;
  /** Lines of the template; blank lines and comments are kept as written. */
  lines: string[];
}

const t = (id: string, name: string, group: TemplateGroup, lines: string[]): GitignoreTemplate => ({ id, name, group, lines });

export const TEMPLATES: readonly GitignoreTemplate[] = [
  // ---- languages
  t("node", "Node.js", "language", ["node_modules/", "npm-debug.log*", "yarn-debug.log*", "yarn-error.log*", "pnpm-debug.log*", ".npm", ".yarn/cache", ".pnp.*", "*.tsbuildinfo", "coverage/", ".nyc_output/"]),
  t("python", "Python", "language", ["__pycache__/", "*.py[cod]", "*$py.class", ".venv/", "venv/", "env/", "*.egg-info/", ".eggs/", "build/", "dist/", ".pytest_cache/", ".mypy_cache/", ".ruff_cache/", ".coverage", "htmlcov/", ".ipynb_checkpoints/"]),
  t("java", "Java", "language", ["*.class", "*.jar", "*.war", "*.ear", "hs_err_pid*", "target/", "build/", ".gradle/", "out/"]),
  t("kotlin", "Kotlin / Android", "language", ["*.apk", "*.aab", "*.ap_", "*.dex", "local.properties", ".gradle/", "build/", "captures/", ".externalNativeBuild/", ".cxx/"]),
  t("go", "Go", "language", ["*.exe", "*.exe~", "*.dll", "*.so", "*.dylib", "*.test", "*.out", "vendor/", "go.work"]),
  t("rust", "Rust", "language", ["target/", "**/*.rs.bk", "*.pdb"]),
  t("dotnet", ".NET / C#", "language", ["bin/", "obj/", "*.user", "*.suo", ".vs/", "*.nupkg", "[Dd]ebug/", "[Rr]elease/", "TestResults/", "*.log"]),
  t("php", "PHP / Composer", "language", ["/vendor/", "composer.phar", ".phpunit.result.cache", ".php-cs-fixer.cache"]),
  t("ruby", "Ruby", "language", ["*.gem", "*.rbc", "/.bundle/", "/vendor/bundle", "/log/*", "/tmp/*", "/coverage/"]),
  t("swift", "Swift / Xcode", "language", ["xcuserdata/", "*.xcworkspace/xcuserdata/", "DerivedData/", ".build/", "*.xccheckout", "*.moved-aside", "Pods/"]),
  t("dart", "Dart / Flutter", "language", [".dart_tool/", ".packages", ".pub-cache/", "build/", ".flutter-plugins", ".flutter-plugins-dependencies", "pubspec.lock"]),
  t("c-cpp", "C / C++", "language", ["*.o", "*.obj", "*.a", "*.lib", "*.so", "*.dylib", "*.dll", "*.exe", "*.out", "*.d", "CMakeCache.txt", "CMakeFiles/", "cmake-build-*/"]),
  // ---- frameworks
  t("nextjs", "Next.js", "framework", [".next/", "out/", ".vercel", "next-env.d.ts"]),
  t("react-vite", "React / Vite", "framework", ["dist/", "dist-ssr/", ".vite/", "*.local"]),
  t("angular", "Angular", "framework", ["/dist/", "/tmp/", "/out-tsc/", ".angular/", "/.sass-cache/"]),
  t("vue-nuxt", "Vue / Nuxt", "framework", [".nuxt/", ".output/", "dist/", ".nitro/", ".cache/"]),
  t("django", "Django", "framework", ["*.log", "db.sqlite3", "db.sqlite3-journal", "media/", "staticfiles/", "local_settings.py"]),
  t("laravel", "Laravel", "framework", ["/vendor/", "/node_modules/", "/public/hot", "/public/storage", "/storage/*.key", "Homestead.json", "Homestead.yaml", "auth.json"]),
  t("rails", "Ruby on Rails", "framework", ["/db/*.sqlite3", "/db/*.sqlite3-journal", "/public/assets", "/config/master.key", "/storage/*", "!/storage/.keep"]),
  t("spring", "Spring Boot", "framework", ["HELP.md", "target/", "!.mvn/wrapper/maven-wrapper.jar", "build/", "!gradle/wrapper/gradle-wrapper.jar", "*.log"]),
  // ---- IDEs and editors
  t("vscode", "Visual Studio Code", "ide", [".vscode/*", "!.vscode/settings.json", "!.vscode/tasks.json", "!.vscode/launch.json", "!.vscode/extensions.json", "*.code-workspace", ".history/"]),
  t("jetbrains", "JetBrains (IntelliJ, WebStorm…)", "ide", [".idea/", "*.iml", "*.iws", "*.ipr", "out/"]),
  t("visualstudio", "Visual Studio", "ide", [".vs/", "*.suo", "*.user", "*.userosscache", "*.sln.docstates", "*.rsuser", "_ReSharper*/"]),
  t("vim", "Vim", "ide", ["[._]*.s[a-v][a-z]", "[._]*.sw[a-p]", "[._]s[a-rt-v][a-z]", "[._]ss[a-gi-z]", "[._]sw[a-p]", "Session.vim", ".netrwhist", "*~", "tags"]),
  t("eclipse", "Eclipse", "ide", [".metadata/", ".classpath", ".project", ".settings/", "bin/", "*.pydevproject"]),
  // ---- operating systems
  t("macos", "macOS", "os", [".DS_Store", ".AppleDouble", ".LSOverride", "._*", ".Spotlight-V100", ".Trashes", ".fseventsd"]),
  t("windows", "Windows", "os", ["Thumbs.db", "ehthumbs.db", "Desktop.ini", "$RECYCLE.BIN/", "*.lnk"]),
  t("linux", "Linux", "os", ["*~", ".fuse_hidden*", ".directory", ".Trash-*", ".nfs*"]),
  // ---- tools
  t("dotenv", "Environment files (.env)", "tool", [".env", ".env.*", "!.env.example", "!.env.sample"]),
  t("logs", "Logs", "tool", ["*.log", "logs/", "log/"]),
  t("docker", "Docker", "tool", ["docker-compose.override.yml", ".docker/"]),
  t("terraform", "Terraform", "tool", [".terraform/", "*.tfstate", "*.tfstate.*", "crash.log", "*.tfvars", "!example.tfvars", ".terraform.lock.hcl"]),
  t("secrets", "Keys and secrets", "tool", ["*.pem", "*.key", "*.p12", "*.pfx", "*.jks", "*.keystore", "id_rsa", "id_ed25519", "secrets.json"]),
];

export const GROUP_ORDER: readonly TemplateGroup[] = ["language", "framework", "ide", "os", "tool"];

const BY_ID = new Map(TEMPLATES.map((tpl) => [tpl.id, tpl]));

export function findTemplates(query: string): GitignoreTemplate[] {
  const q = query.trim().toLowerCase();
  return q ? TEMPLATES.filter((tpl) => tpl.name.toLowerCase().includes(q) || tpl.id.includes(q)) : [...TEMPLATES];
}

const isPattern = (line: string) => line.trim() !== "" && !line.trimStart().startsWith("#");

export interface GenerateResult {
  text: string;
  /** Patterns skipped because an earlier section already had the identical line. */
  duplicates: number;
  unknown: string[];
}

/**
 * One commented section per template, in the order given. A pattern that an earlier section already contains is not
 * repeated (a repeated `!negation` would still be harmless, but noise hides real changes in review).
 * `custom` is appended last, so a user's `!keep-this` can override the templates above it.
 */
export function generateGitignore(selectedIds: readonly string[], custom = ""): GenerateResult {
  const seen = new Set<string>();
  const unknown: string[] = [];
  let duplicates = 0;
  const sections: string[] = [];

  for (const id of new Set(selectedIds)) {
    const tpl = BY_ID.get(id);
    if (!tpl) {
      unknown.push(id);
      continue;
    }
    const kept: string[] = [];
    for (const line of tpl.lines) {
      if (isPattern(line)) {
        if (seen.has(line)) {
          duplicates++;
          continue;
        }
        seen.add(line);
      }
      kept.push(line);
    }
    if (kept.length > 0) sections.push([`# ${tpl.name}`, ...kept].join("\n"));
  }

  const extra = custom.replace(/\r\n/g, "\n").trim();
  if (extra) sections.push(["# Custom", ...extra.split("\n")].join("\n"));

  return { text: sections.length ? `${sections.join("\n\n")}\n` : "", duplicates, unknown };
}

export function countPatterns(text: string): number {
  return text.split("\n").filter(isPattern).length;
}

/** A realistic starting selection for the "use example" button. */
export const EXAMPLE_SELECTION = ["node", "nextjs", "vscode", "macos", "windows", "dotenv"];
