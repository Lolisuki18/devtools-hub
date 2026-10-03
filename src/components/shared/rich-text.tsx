import { Fragment, type ReactNode } from "react";
import Link from "next/link";

interface RichTextProps {
  /** Text with light inline markup: **bold**, `code` and [label](/internal-path). */
  text: string;
  /** Class for **bold** runs (defaults to inheriting the surrounding colour, like <strong>). */
  strongClassName?: string;
}

const TOKEN = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;

/** Renders translated copy that needs a bold word, inline code or a link without splitting sentences into pieces. */
export function RichText({ text, strongClassName }: RichTextProps) {
  const nodes: ReactNode[] = text.split(TOKEN).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i} className={strongClassName}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`")) return <code key={i} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em]">{part.slice(1, -1)}</code>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      return (
        <Link key={i} href={link[2]} className="font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-500 dark:text-emerald-400">
          {link[1]}
        </Link>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
  return <>{nodes}</>;
}
