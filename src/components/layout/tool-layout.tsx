import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface ToolLayoutProps {
  title: string;
  description: string;
  icon: LucideIcon;
  actions?: ReactNode;
  statusBar?: ReactNode;
  children: ReactNode;
}

export function ToolLayout({
  title,
  description,
  icon: Icon,
  actions,
  statusBar,
  children,
}: ToolLayoutProps) {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <div className="flex shrink-0 flex-col gap-3 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div
            className="flex size-9 shrink-0 items-center justify-center rounded-md text-primary-foreground"
            style={{ backgroundImage: "var(--gradient-brand)" }}
          >
            <Icon className="size-5" />
          </div>
          <div>
            <h1 className="text-sm font-semibold">{title}</h1>
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>

      {statusBar && (
        <div className="flex shrink-0 items-center gap-4 border-t bg-muted/30 px-4 py-1.5 font-mono text-xs text-muted-foreground">
          {statusBar}
        </div>
      )}
    </div>
  );
}
