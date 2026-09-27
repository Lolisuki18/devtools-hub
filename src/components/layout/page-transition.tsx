"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div key={pathname} className="h-full animate-in fade-in slide-in-from-bottom-1 duration-300">
      {children}
    </div>
  );
}
