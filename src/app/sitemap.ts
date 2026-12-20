import type { MetadataRoute } from "next";
import { toolsRegistry } from "@/lib/tools-registry";
import { SITE_URL } from "@/lib/site";

const BASE_URL = SITE_URL;

/** The site is statically generated, so the build date is when every page was last (re)built. */
const LAST_MODIFIED = new Date();

export default function sitemap(): MetadataRoute.Sitemap {
  // ── 1. Home ───────────────────────────────────────────────────────────────
  const homeEntry: MetadataRoute.Sitemap[number] = {
    url: BASE_URL,
    lastModified: LAST_MODIFIED,
    changeFrequency: "daily",
    priority: 1.0,
  };

  // ── 2. Tool pages (sourced from the single registry — zero drift) ─────────
  const toolEntries: MetadataRoute.Sitemap = toolsRegistry.map((tool) => ({
    url: `${BASE_URL}${tool.href}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  // ── 3. System / UX pages ─────────────────────────────────────────────────
  const systemEntries: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/changelog`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/shortcuts`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  // ── 4. Legal & informational pages ───────────────────────────────────────
  const legalEntries: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/about`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/privacy-policy`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/verify-privacy`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/terms`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  return [homeEntry, ...toolEntries, ...systemEntries, ...legalEntries];
}
