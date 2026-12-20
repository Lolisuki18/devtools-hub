import { expect, test, type Page } from "@playwright/test";

// The site origin comes from NEXT_PUBLIC_SITE_URL at build time, so these tests compare paths and consistency, not a fixed domain.
async function head(page: Page) {
  return page.evaluate(() => {
    const meta = (sel: string) => document.querySelector(sel)?.getAttribute("content") ?? null;
    return {
      title: document.title,
      description: meta('meta[name="description"]'),
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? null,
      ogTitle: meta('meta[property="og:title"]'),
      ogUrl: meta('meta[property="og:url"]'),
      ogImage: meta('meta[property="og:image"]'),
      ogType: meta('meta[property="og:type"]'),
      twitterCard: meta('meta[name="twitter:card"]'),
      twitterImage: meta('meta[name="twitter:image"]'),
      robots: meta('meta[name="robots"]'),
      h1: Array.from(document.querySelectorAll("h1")).map((h) => h.textContent?.trim()),
      jsonLd: Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((s) => JSON.parse(s.textContent ?? "{}")),
    };
  });
}

test.describe("search engine optimisation", () => {
  test("every tool page has its own title, description and canonical URL", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    const paths = [...sitemap.matchAll(/<loc>https?:\/\/[^/]+(\/[a-z0-9-]+)<\/loc>/g)].map((m) => m[1]);
    const tools = paths.filter((p) => !["/about", "/privacy-policy", "/verify-privacy", "/terms", "/shortcuts", "/changelog"].includes(p));
    expect(tools.length).toBeGreaterThan(30);

    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const path of tools) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(200);
      const html = await res.text();
      const title = /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? "";
      const description = /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? "";
      const canonical = /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1] ?? "";
      expect(title, path).toMatch(/\| Verdbench$/);
      expect(new URL(canonical).pathname, path).toBe(path);
      titles.add(title);
      descriptions.add(description);
    }
    expect(titles.size, "titles must be unique per tool").toBe(tools.length);
    expect(descriptions.size, "descriptions must be unique per tool").toBe(tools.length);
  });

  test("a tool page carries Open Graph, Twitter card, JSON-LD and one h1", async ({ page }) => {
    await page.goto("/json-formatter");
    const h = await head(page);
    expect(h.title).toContain("JSON");
    expect(h.ogTitle).toBe(h.title);
    expect(new URL(h.ogUrl!).pathname).toBe("/json-formatter");
    expect(h.ogType).toBe("website");
    expect(h.twitterCard).toBe("summary_large_image");
    expect(h.ogImage).toMatch(/\/og\/json-formatter/);
    expect(h.twitterImage ?? h.ogImage).toBeTruthy();
    expect(h.h1).toHaveLength(1);
    const types = h.jsonLd.flatMap((j) => (j["@graph"] ?? [j]).map((n: { "@type": string }) => n["@type"]));
    expect(types).toEqual(expect.arrayContaining(["SoftwareApplication", "FAQPage"]));
  });

  test("the home page has a descriptive h1, an h2 and WebSite structured data", async ({ page }) => {
    await page.goto("/");
    const h = await head(page);
    expect(new URL(h.canonical!).pathname).toBe("/");
    expect(h.h1).toHaveLength(1);
    expect(h.h1[0]).toMatch(/Verdbench/);
    expect(h.h1[0]).toMatch(/Bộ công cụ lập trình online/);
    await expect(page.locator("h2").first()).toHaveCount(1);
    expect(h.jsonLd.some((j) => j["@type"] === "WebSite")).toBe(true);
  });

  test("info pages have canonical URLs and distinct titles", async ({ page }) => {
    const seen = new Set<string>();
    for (const path of ["/about", "/privacy-policy", "/verify-privacy", "/terms", "/shortcuts", "/changelog"]) {
      await page.goto(path);
      const h = await head(page);
      expect(new URL(h.canonical!).pathname, path).toBe(path);
      expect(h.robots, path).toContain("index");
      seen.add(h.title);
    }
    expect(seen.size).toBe(6);
  });

  test("every tool has its own share image", async ({ request }) => {
    const a = await request.get("/og/json-formatter");
    const b = await request.get("/og/regex-tester");
    for (const r of [a, b]) {
      expect(r.status()).toBe(200);
      expect(r.headers()["content-type"]).toContain("image/png");
    }
    expect((await a.body()).equals(await b.body())).toBe(false);
    expect((await request.get("/og/not-a-tool")).status()).toBe(404);
  });

  test("the share image and iOS icon are real PNGs", async ({ request }) => {
    const og = await request.get("/opengraph-image");
    expect(og.status()).toBe(200);
    expect(og.headers()["content-type"]).toContain("image/png");
    expect((await og.body()).length).toBeGreaterThan(5_000);
    const apple = await request.get("/apple-icon");
    expect(apple.status()).toBe(200);
    expect(apple.headers()["content-type"]).toContain("image/png");
  });

  test("robots.txt lets Google fetch the JS and CSS, and the sitemap is reachable", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).not.toMatch(/Disallow:\s*\/_next/);
    expect(robots).toMatch(/Sitemap:\s*https?:\/\/.+\/sitemap\.xml/);
    expect((await request.get("/sitemap.xml")).status()).toBe(200);
    // the assets robots.txt must not hide are really served
    const home = await (await request.get("/")).text();
    const asset = /\/_next\/static\/[^"']+\.css/.exec(home)?.[0];
    expect(asset).toBeTruthy();
    expect((await request.get(asset!)).status()).toBe(200);
  });

  test("unknown URLs answer 404 and are kept out of the index", async ({ request }) => {
    const res = await request.get("/definitely-not-a-page");
    expect(res.status()).toBe(404);
    expect(await res.text()).toMatch(/<meta name="robots" content="noindex/);
  });
});
