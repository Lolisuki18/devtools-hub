import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

import { ThemeProvider } from "@/components/theme-provider";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SiteHeader } from "@/components/layout/site-header";
import { PageTransition } from "@/components/layout/page-transition";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { CommandPaletteProvider } from "@/components/command-palette";
import { LanguageProvider } from "@/components/language-provider";

const fontSans = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const fontMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "DevForge - Bộ công cụ lập trình",
    template: "%s | DevForge",
  },
  description:
    "Xưởng công cụ tiện ích lập trình mạnh mẽ, hiện đại và bảo mật dành cho lập trình viên.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${fontSans.variable} ${fontMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="h-full overflow-hidden" suppressHydrationWarning>
        <LanguageProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <TooltipProvider>
              <CommandPaletteProvider>
                <SidebarProvider className="h-full overflow-hidden">
                  <AppSidebar />
                  <SidebarInset className="h-full min-h-0 overflow-hidden">
                    <SiteHeader />
                    <div className="flex min-h-0 flex-1 flex-col overflow-auto">
                      <PageTransition>{children}</PageTransition>
                    </div>
                  </SidebarInset>
                </SidebarProvider>
              </CommandPaletteProvider>
            </TooltipProvider>
            <Toaster />
          </ThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
