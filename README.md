# Darianna Lash & Brow · landing

Landing de una página para reservar por WhatsApp: servicios y precios, cómo
se aparta la cita con la seña, ubicación, horario y preguntas frecuentes.
Hecha desde cero el 2026-12-21 como caso vendible para salones que reservan
por WhatsApp. Color definitivo de Darianna: morado sólido, neutros teñidos hacia su
familia, blanco frío y Bodoni Moda en titulares.

Stack: Next.js 16, React 19, TypeScript, Tailwind v4 y framer-motion.
Lleva los tres efectos elegidos en el espacio mock: kinetic typography en
portada («Te despiertas ya arreglada / lista / sin rímel», dos vueltas y se
detiene), parallax ligero de capas atenuado en móvil con la cinta morada
que se mueve con el scroll, y expanding image accordion al toque con
cuatro servicios. Todo apagado o quieto con `prefers-reduced-motion`.

## Correrla en local

```bash
npm install
npm run dev
```

Y abrir http://localhost:3000. Para comprobar que compila como producción:

```bash
npm run build
npm run start
```

## Dónde se cambia cada cosa

| Qué | Dónde |
|---|---|
| Precios, servicios, dirección, horario, WhatsApp | `src/data/negocio.ts` (un solo archivo, todo sale de ahí) |
| Colores | `src/app/globals.css`, bloque `@theme` (`--color-tinta`, `--color-blanco-frio`, `--color-morado`) |
| Tipografías | `src/app/layout.tsx` (Bodoni Moda y Archivo) |
| Textos de secciones y preguntas | `src/app/page.tsx` |
| Portada (titular que rota, parallax, cinta, precio ancla) | `src/components/Portada.tsx` |
| Acordeón de imágenes | `src/components/Acordeon.tsx` |
| Fotos | `public/images/` |

El número de WhatsApp va en `whatsappInternacional` con código de país y sin
espacios (`5363287239`); los enlaces `wa.me` se generan solos, con el mensaje
ya escrito según el servicio que toque la clienta.

Los precios en CUP son la referencia del 2026-12-20 (970 CUP por USD). La
página dice que se paga en CUP al cambio del día; si se quiere actualizar la
referencia, se cambian los `cupReferencia` en `src/data/negocio.ts`.

## Fotos provisionales de stock

Son de Pexels, licencia libre (uso comercial permitido, sin atribución
obligatoria; el pie de página las acredita igual). Descargadas el 2026-12-21:

| Archivo | Autor | Fuente |
|---|---|---|
| `stock-provisional-cejas-pinzas.jpg` (portada) | Antoni Shkraba | https://www.pexels.com/photo/person-plucking-woman-s-eyebrow-5178009/ |
| `stock-provisional-aplicando-pestanas.jpg` (cómo reservar) | Nataliya Vaitkevich | https://www.pexels.com/photo/hands-putting-cosmetic-eyelashes-on-client-s-eye-5128235/ |
| `stock-provisional-ojo-cerrado.jpg` (ubicación) | Angela Roma | https://www.pexels.com/photo/closed-eye-of-anonymous-woman-7479963/ |

Para cambiarlas por trabajos reales de Darianna: guardar las fotos nuevas en
`public/images/` (verticales, mínimo 1200 px de ancho), sustituir las rutas
en `src/components/Portada.tsx` y `src/app/page.tsx`, ajustar los textos
`alt` y borrar la línea de crédito del pie de página.

## Registro de citas

En `registro/`: CSV simple para contar mensajes, citas cerradas y no-shows
cada semana. Ver `registro/README.md`.

## Qué falta antes de publicar

- [ ] Fotos reales de trabajos de Darianna en vez del stock provisional.
- [x] Color definitivo de Darianna: el morado, aplicado el 2026-12-21.
- [ ] Testimonios reales de clientas: la sección quedó fuera a propósito,
      nada de inventar prueba social. Cuando haya dos o tres frases reales
      con nombre, se añade entre servicios y cómo reservar.
- [x] Precios confirmados por Gothan el 2026-12-21 contra la foto de
      Darianna: coinciden con los del 2026-12-20.
- [ ] Dominio y hosting, solo con el sí de Gothan. Hoy no hay repo de
      GitHub ni despliegue: esto vive solo en local. Al elegir dominio,
      fijar `NEXT_PUBLIC_SITE_URL` con esa dirección y añadir
      `metadataBase` en `src/app/layout.tsx` con la misma, para que
      sitemap, robots y la vista previa al compartir apunten al dominio
      real y no a localhost. HTTPS lo da el hosting.
- [ ] Política de cancelación y devolución de seña confirmada por
      Darianna: `/terminos` es borrador sin plazos inventados y remite a
      acordarlo por WhatsApp hasta que ella la cierre.

## Checklist de publicación

Aplicada el 2026-12-21 lo que no depende de dominio ni hosting: favicon
(`src/app/icon.svg`, la D sobre el morado), 404 propia
(`src/app/not-found.tsx`), `/privacidad` y `/terminos` como borradores
adaptados al negocio y enlazados en el pie, `sitemap.ts` y `robots.ts`
con `NEXT_PUBLIC_SITE_URL`, y velocidad medida en local. Los textos
legales son borrador, no asesoría legal. Detalle y números en
`CHECKLIST-PUBLICACION.md`.
