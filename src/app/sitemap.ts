import type { MetadataRoute } from "next";
import { toolsRegistry } from "@/lib/tools-registry";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://verdbench.ninhhub.id.vn";

/** ISO date string for lastModified — set once per build */
const LAST_MODIFIED = new Date("2026-10-01T00:00:00.000Z");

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
      url: `${BASE_URL}/terms`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  return [homeEntry, ...toolEntries, ...systemEntries, ...legalEntries];
}
