import { toolMetadata } from "@/lib/seo";

// Gives this tool its own title, description, canonical URL and social-share tags (its page is a client component, which cannot export metadata).
export const metadata = toolMetadata("sql-explain-visualizer");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
