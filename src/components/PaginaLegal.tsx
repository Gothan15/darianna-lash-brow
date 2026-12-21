// Marco común de las páginas legales (privacidad y términos): misma tinta,
// morado y Bodoni de la portada, texto corrido legible y salida a reservar.
// Los textos que reciben son BORRADORES adaptados al negocio, no asesoría
// legal: Darianna debe revisarlos y confirmar su política antes de publicar.

import Link from "next/link";
import type { ReactNode } from "react";
import { enlaceWhatsApp, negocio } from "@/data/negocio";

export default function PaginaLegal({
  titulo,
  children,
}: {
  titulo: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-svh bg-blanco-frio text-tinta">
      <header className="bg-tinta px-5 py-10 text-blanco-frio sm:px-8 lg:px-14">
        <Link href="/" className="font-titular text-2xl font-semibold">
          {negocio.nombre}
        </Link>
        <h1 className="mt-10 font-titular text-4xl leading-tight font-semibold sm:text-5xl">
          {titulo}
        </h1>
      </header>

      <article className="mx-auto max-w-3xl px-5 py-12 sm:px-8 [&_h2]:mt-10 [&_h2]:font-titular [&_h2]:text-2xl [&_h2]:font-semibold [&_p]:mt-4 [&_p]:leading-relaxed [&_p]:text-gris-texto">
        {children}

        <div className="mt-14 flex flex-wrap items-center gap-4 border-t border-linea pt-8">
          <a
            href={enlaceWhatsApp()}
            target="_blank"
            rel="noopener noreferrer"
            className="boton-luz px-7 py-4 font-semibold text-white"
          >
            Reservar por WhatsApp
          </a>
          <Link
            href="/"
            className="font-semibold text-morado underline-offset-4 hover:underline"
          >
            Volver al inicio
          </Link>
        </div>
      </article>
    </main>
  );
}
