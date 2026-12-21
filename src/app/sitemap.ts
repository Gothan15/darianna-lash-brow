// Sitemap por convención de Next: se sirve en /sitemap.xml.
// La dirección base sale de NEXT_PUBLIC_SITE_URL. Sin dominio elegido cae a
// localhost, que solo sirve en local: al publicar hay que fijar la variable
// con el dominio real y añadir metadataBase en layout.tsx con la misma
// dirección, para que sitemap, robots y vista previa apunten al mismo sitio.

import type { MetadataRoute } from "next";

const sitio = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${sitio}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${sitio}/privacidad`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${sitio}/terminos`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
