// Robots por convención de Next: se sirve en /robots.txt.
// Todo indexable y el sitemap anunciado. La dirección base sale de
// NEXT_PUBLIC_SITE_URL, igual que en sitemap.ts: al elegir dominio hay que
// fijarla (y añadir metadataBase en layout.tsx) antes de publicar.

import type { MetadataRoute } from "next";

const sitio = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${sitio}/sitemap.xml`,
  };
}
