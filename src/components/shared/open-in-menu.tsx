"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowUpRight, ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/components/language-provider";
import { useToolStrings, defineToolStrings } from "@/lib/i18n/tool-strings";
import { queueHandoff } from "@/lib/tool-handoff";
import { toolsRegistry, type ToolId } from "@/lib/tools-registry";

const STRINGS = defineToolStrings(
  { label: "Mở trong…", heading: "Gửi nội dung này tới", tooLarge: "Nội dung quá lớn để chuyển sang công cụ khác." },
  { label: "Open in…", heading: "Send this to", tooLarge: "This is too large to pass to another tool." }
);

interface OpenInMenuProps {
  /** What to send. Empty text disables the button. */
  text: string;
  targets: readonly ToolId[];
}

/** Sends text to another tool through sessionStorage (never the URL) and navigates there. */
export function OpenInMenu({ text, targets }: OpenInMenuProps) {
  const ui = useToolStrings(STRINGS);
  const { dict } = useLanguage();
  const router = useRouter();

  const options = targets.flatMap((id) => {
    const tool = toolsRegistry.find((t) => t.id === id);
    return tool ? [{ tool, title: dict.tools[id].title }] : [];
  });

  const go = (id: ToolId, href: string) => {
    if (!queueHandoff(id, text)) {
      toast.error(ui.tooLarge);
      return;
    }
    router.push(href);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="sm" className="gap-1.5" disabled={!text.trim()} />}>
        <ArrowUpRight className="size-3.5" />
        <span className="sr-only sm:not-sr-only">{ui.label}</span>
        <ChevronDown className="size-3 opacity-60" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="text-xs text-muted-foreground">{ui.heading}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {options.map(({ tool, title }) => {
          const Icon = tool.icon;
          return (
            <DropdownMenuItem key={tool.id} onClick={() => go(tool.id, tool.href)} className="cursor-pointer gap-2 text-xs">
              <Icon className="size-3.5 text-emerald-700 dark:text-emerald-400" />
              {title}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
