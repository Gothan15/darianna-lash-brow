// Página 404 propia: quien llegue a una dirección que no existe cae en la
// identidad del negocio y tiene dos salidas claras, volver al inicio o
// reservar por WhatsApp. Nada de la pantalla pelada que trae Next.

import Link from "next/link";
import { enlaceWhatsApp, negocio } from "@/data/negocio";

export default function NoEncontrada() {
  return (
    <main className="flex min-h-svh flex-col justify-between bg-tinta px-5 py-10 text-blanco-frio sm:px-8 lg:px-14">
      <p className="font-titular text-2xl font-semibold">{negocio.nombre}</p>

      <div className="max-w-2xl py-16">
        <p className="text-sm font-semibold tracking-wide text-morado-claro uppercase">
          Esta página no existe
        </p>
        <h1 className="mt-4 font-titular text-5xl leading-tight font-semibold sm:text-6xl">
          Por aquí no hay pestañas que valgan.
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-blanco-frio/80">
          El enlace que seguiste no lleva a ningún servicio. Vuelve al inicio
          para ver precios y horario, o reserva directo por WhatsApp.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-4">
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
            className="border border-blanco-frio/40 px-7 py-4 font-semibold text-blanco-frio transition-colors hover:border-morado-claro hover:text-morado-claro"
          >
            Volver al inicio
          </Link>
        </div>
      </div>

      <p className="text-sm text-blanco-frio/70">
        {negocio.direccion}, {negocio.zona}. {negocio.horario}
      </p>
    </main>
  );
}
