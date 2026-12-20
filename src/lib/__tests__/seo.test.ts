import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import robots from "../../app/robots";
import sitemap from "../../app/sitemap";
import { pageMetadata, toolDescription, toolMetadata, toolTitle } from "../seo";
import { SITE_URL } from "../site";
import { toolsRegistry } from "../tools-registry";

const appDir = join(__dirname, "..", "..", "app");

describe("per-tool metadata", () => {
  it("every tool has a layout that exports its own metadata", () => {
    for (const tool of toolsRegistry) {
      const file = join(appDir, tool.href.slice(1), "layout.tsx");
      expect(existsSync(file), `${tool.href} needs a layout.tsx (run npm run new-tool, or copy another tool's)`).toBe(true);
      expect(readFileSync(file, "utf8")).toContain(`toolMetadata("${tool.id}")`);
    }
  });

  it("titles and descriptions are unique across tools", () => {
    const titles = toolsRegistry.map((t) => toolTitle(t.id));
    const descriptions = toolsRegistry.map((t) => toolDescription(t.id));
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  it("titles and descriptions fit search-result limits", () => {
    for (const tool of toolsRegistry) {
      // the root layout appends " | Verdbench" (12 chars) to titles
      expect(toolTitle(tool.id).length + 12, `${tool.id} title is too long`).toBeLessThanOrEqual(75);
      const description = toolDescription(tool.id);
      expect(description.length, `${tool.id} description is too short`).toBeGreaterThanOrEqual(70);
      expect(description.length, `${tool.id} description is too long`).toBeLessThanOrEqual(200);
    }
  });

  it("uses each tool's real route as its canonical URL (id and route can differ)", () => {
    const differing = toolsRegistry.filter((t) => t.href !== `/${t.id}`);
    expect(differing.length).toBeGreaterThan(0);
    for (const tool of differing) expect(toolMetadata(tool.id).alternates?.canonical).toBe(tool.href);
  });

  it("names the share image on every page (a child's openGraph replaces the root's)", () => {
    const meta = toolMetadata("json-formatter");
    expect((meta.openGraph?.images as { url: string }[])[0].url).toBe("/og/json-formatter");
    expect(meta.twitter?.images).toEqual(["/og/json-formatter"]);
    const page = pageMetadata({ title: "About", description: "x", path: "/about" });
    expect((page.openGraph?.images as { url: string }[])[0].url).toBe("/opengraph-image");
  });

  it("sets a canonical path, Open Graph and Twitter card", () => {
    const meta = toolMetadata("json-formatter");
    expect(meta.alternates?.canonical).toBe("/json-formatter");
    expect(meta.openGraph).toMatchObject({ type: "website", url: "/json-formatter", siteName: "Verdbench", locale: "vi_VN" });
    expect(meta.twitter).toMatchObject({ card: "summary_large_image" });
    expect(meta.robots).toEqual({ index: true, follow: true });
  });

  it("static pages get the same treatment", () => {
    const meta = pageMetadata({ title: "Giới thiệu", description: "d", path: "/about" });
    expect(meta.alternates?.canonical).toBe("/about");
    expect(meta.openGraph).toMatchObject({ title: "Giới thiệu | Verdbench" });
  });
});

describe("robots.txt and sitemap.xml", () => {
  it("lets crawlers fetch Next.js assets (Google needs the JS/CSS to render pages)", () => {
    const rules = robots().rules;
    const disallow = ([] as unknown[]).concat(rules).flatMap((r) => (r as { disallow?: string | string[] }).disallow ?? []);
    expect(disallow).not.toContain("/_next/");
    expect(robots().sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });

  it("lists every tool and the info pages once, on the configured origin", () => {
    const urls = sitemap().map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const tool of toolsRegistry) expect(urls).toContain(`${SITE_URL}${tool.href}`);
    for (const path of ["/about", "/privacy-policy", "/verify-privacy", "/terms", "/shortcuts", "/changelog"]) expect(urls).toContain(`${SITE_URL}${path}`);
    expect(urls.every((u) => u.startsWith(SITE_URL))).toBe(true);
  });

  it("reports a real, recent last-modified date", () => {
    const first = sitemap()[0].lastModified as Date;
    expect(Math.abs(Date.now() - first.getTime())).toBeLessThan(60_000);
  });
});
