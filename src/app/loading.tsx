import { Skeleton } from "@/components/ui/skeleton";

/**
 * Shown while a tool's code is still downloading after a client-side navigation, so the page does not look frozen.
 * The shape mirrors ToolLayout (header, two panes) to avoid a layout jump when the real tool replaces it.
 */
export default function Loading() {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col" role="status" aria-label="Loading">
      <div className="flex shrink-0 items-center gap-3 border-b px-4 py-3">
        <Skeleton className="size-9 shrink-0" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-3.5 w-40" />
          <Skeleton className="h-3 w-72 max-w-full" />
        </div>
      </div>
      <div className="grid flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-2">
        <Skeleton className="min-h-48" />
        <Skeleton className="min-h-48" />
      </div>
    </div>
  );
}
