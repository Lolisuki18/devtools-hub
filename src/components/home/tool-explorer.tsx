"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { toolCategories, toolsRegistry, type ToolCategory } from "@/lib/tools-registry";

export function ToolExplorer() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ToolCategory | "All">("All");

  const filteredTools = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return toolsRegistry.filter((tool) => {
      const matchesCategory = category === "All" || tool.category === category;
      const matchesQuery =
        !normalizedQuery ||
        tool.title.toLowerCase().includes(normalizedQuery) ||
        tool.description.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [query, category]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools by name or description..."
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["All", ...toolCategories] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                category === cat
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filteredTools.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed py-16 text-center text-muted-foreground">
          <Search className="size-6" />
          <p>No tools match &quot;{query}&quot;.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool) => (
            <Link key={tool.id} href={tool.href} className="group">
              <Card className="relative h-full overflow-hidden border-border/80 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg hover:glow-primary">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div
                      className="flex size-9 items-center justify-center rounded-md text-primary-foreground transition-transform duration-200 group-hover:scale-110"
                      style={{ backgroundImage: "var(--gradient-brand)" }}
                    >
                      <tool.icon className="size-5" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      {tool.isNew && (
                        <Badge className="h-5 px-1.5 text-[10px]">New</Badge>
                      )}
                      <Badge variant="secondary" className="h-5 px-1.5 text-[10px]">
                        {tool.category}
                      </Badge>
                    </div>
                  </div>
                  <CardTitle className="pt-2 transition-colors group-hover:text-primary">
                    {tool.title}
                  </CardTitle>
                  <CardDescription>{tool.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
