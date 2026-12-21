# Checklist de publicación (Pedro Martínez) contra la landing de Darianna

Pasada el 2026-12-21 y aplicada el mismo día lo que no depende de dominio
ni hosting, sin publicar ni desplegar.

## Ya hecho
- Secretos fuera del frontend: no hay claves, tokens ni variables de entorno en `src/`.
- Títulos y descripciones para Google: metadata en `src/app/layout.tsx`.
- Imagen al compartir: Open Graph y Twitter con la foto provisional. Al elegir dominio, añadir `metadataBase` y cambiar la foto por un trabajo real.
- Favicon: `src/app/icon.svg`, la D blanca sobre el morado de Darianna, legible a 16 px.
- Sitemap y robots: `src/app/sitemap.ts` y `src/app/robots.ts`, servidos en `/sitemap.xml` y `/robots.txt`. La dirección base sale de `NEXT_PUBLIC_SITE_URL` con respaldo localhost solo para local.
- Página de privacidad: `/privacidad`, borrador adaptado al negocio (sin rastreo ni cookies, datos solo por WhatsApp, fotos de clientas solo con permiso). No es asesoría legal.
- Términos y condiciones: `/terminos`, borrador con seña de la mitad y pago en CUP al cambio del día. La política de cancelación y devolución de seña queda sin plazo inventado: Darianna debe confirmarla antes de publicar y entonces se escribe con plazos concretos. Enlaces a ambas páginas en el pie.
- Página 404 propia: `src/app/not-found.tsx` en tinta y morado, con salida a inicio y a reservar por WhatsApp. Captura móvil en `capturas/movil-390-404.png`.
- Texto alternativo en imágenes: las tres fotos llevan `alt` descriptivo.
- Comprimir imágenes: 152 a 196 KB por foto y servidas con `next/image`.
- Velocidad de carga medida en local el 2026-12-21: build de producción en verde, todas las rutas estáticas; inicio 68,5 KB de HTML (8,8 KB con gzip) servido en 0,07 a 0,28 s en local, `/privacidad` y `/terminos` unos 15 KB en menos de 0,02 s, 404 en 0,01 s. Sin Lighthouse: no corrió en este entorno, no se inventa su nota.
- Contraste de color: medido en la pasada morada (blanco sobre morado 8,3:1, morado claro sobre tinta 8,9:1).
- Versión móvil: capturas 390 px, precio y horario en la primera pantalla, sin desborde.
- Enlaces rotos: enlaces de WhatsApp revisados por servicio y ancla a servicios existente.
- Botón claro: Reservar por WhatsApp como acción principal, fijo en móvil.

## Depende de dominio y hosting
- Forzar HTTPS: lo da el hosting que se elija.
- Fijar `NEXT_PUBLIC_SITE_URL` con el dominio real y añadir `metadataBase` en `src/app/layout.tsx` con la misma dirección, para que sitemap, robots y vista previa apunten al dominio y no a localhost.
- Confirmar la política de cancelación y devolución de seña de Darianna y cerrar el texto de `/terminos`.

## No aplica a este negocio
- Aviso de cookies: no hay rastreo que lo exija.
- Validar formularios: no hay formulario, la reserva va por WhatsApp.
- Antispam: sin formulario, no hay dónde meterlo.
- Analítica: decisión abierta. El registro manual de mensajes, citas y no-shows ya mide el dolor; analítica ligera solo si alguien va a mirar visitas.
