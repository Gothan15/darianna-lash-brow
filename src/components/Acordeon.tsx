"use client";

// Expanding image accordion, el tercer efecto del espacio mock: cuatro
// servicios de cerca, el panel tocado se abre y enseña precio y reserva.
// Al toque, no al pasar el cursor: la clienta llega desde el teléfono.
// Cada panel reserva por WhatsApp con el mensaje ya escrito con su servicio.
// Sin cristal ni degradado sobre la foto: el texto va sobre una franja
// sólida de tinta morada oscura, legible sobre la foto más clara y la más oscura.
// Fotos de stock provisionales; el retoque reutiliza la de aplicación con
// otro encuadre hasta que haya fotos reales de Darianna.

import Image from "next/image";
import { useState } from "react";
import { enlaceWhatsApp, precioVisible } from "@/data/negocio";

const paneles = [
  {
    nombre: "Pestañas de punto",
    precioUsd: 3,
    detalle: "Una hora acostada y te despiertas ya arreglada.",
    foto: "/images/stock-provisional-aplicando-pestanas.jpg",
    alt: "Aplicación de pestañas con pinzas y parche bajo el ojo",
    encuadre: "object-[50%_35%]",
  },
  {
    nombre: "Cejas 4K",
    precioUsd: 4,
    detalle: "Diseño y definición de la ceja en una hora.",
    foto: "/images/stock-provisional-cejas-pinzas.jpg",
    alt: "Primer plano de una ceja trabajada con pinzas",
    encuadre: "object-[50%_30%]",
  },
  {
    nombre: "Laminado de cejas",
    precioUsd: 3,
    detalle: "La ceja peinada y fija, sin maquillarla cada mañana.",
    foto: "/images/stock-provisional-ojo-cerrado.jpg",
    alt: "Primer plano de un ojo cerrado con las pestañas marcadas",
    encuadre: "object-[60%_45%]",
  },
  {
    nombre: "Retoque de pestañas",
    precioUsd: 2,
    detalle: "El precio puede variar según el estado de las pestañas.",
    foto: "/images/stock-provisional-aplicando-pestanas.jpg",
    alt: "Detalle de la aplicación de pestañas una a una",
    encuadre: "object-[30%_60%] scale-125",
  },
];

export default function Acordeon() {
  const [abierto, setAbierto] = useState(0);

  return (
    <section className="px-5 py-16 sm:px-8 md:py-24 lg:px-14">
      <h2 className="font-titular ajuste-optico text-4xl font-semibold sm:text-5xl">
        Cuatro servicios, de cerca
      </h2>
      <p className="mt-4 max-w-2xl leading-relaxed text-gris-texto">
        Toca un panel para verlo grande. Cada uno dura una hora y se aparta
        con la seña de la mitad.
      </p>

      {/* En móvil los paneles se apilan y el abierto crece hacia abajo;
          en escritorio se abren de lado. La transición es interrumpible:
          tocar otro panel a mitad de camino no reinicia nada. */}
      <div className="mt-10 flex h-[36rem] flex-col gap-2 md:h-[30rem] md:flex-row">
        {paneles.map((panel, i) => {
          const activo = i === abierto;
          return (
            <article
              key={panel.nombre}
              className="relative min-h-0 overflow-hidden bg-tinta transition-[flex-grow] duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{ flexGrow: activo ? 6 : 1, flexBasis: 0 }}
            >
              <Image
                src={panel.foto}
                alt={panel.alt}
                fill
                sizes="(max-width: 767px) 100vw, 40vw"
                className={`object-cover ${panel.encuadre}`}
              />

              {/* Toda la foto es el botón que abre el panel. */}
              <button
                type="button"
                onClick={() => setAbierto(i)}
                aria-expanded={activo}
                aria-label={`Ver ${panel.nombre}, ${precioVisible(panel.precioUsd)}`}
                className="absolute inset-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-morado-claro"
              />

              {/* Nombre siempre visible sobre franja sólida: en el panel
                  cerrado de escritorio va de lado, como lomo de libro. */}
              {!activo && (
                <p className="pointer-events-none absolute inset-x-0 bottom-0 bg-blanco-frio/95 px-4 py-2 font-titular text-base font-medium text-tinta md:inset-x-auto md:top-0 md:bottom-0 md:left-0 md:flex md:items-end md:px-3 md:py-5">
                  <span className="md:[writing-mode:vertical-rl] md:rotate-180">
                    {panel.nombre}
                  </span>
                </p>
              )}

              {activo && (
                <div className="absolute inset-x-0 bottom-0 bg-blanco-frio/95 px-5 py-4 text-tinta">
                  <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
                    <h3 className="font-titular text-3xl font-semibold">
                      {panel.nombre}
                    </h3>
                    <p className="font-titular text-3xl font-semibold tabular-nums">
                      {precioVisible(panel.precioUsd)}
                    </p>
                  </div>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-gris-texto">
                    {panel.detalle}
                  </p>
                  <a
                    href={enlaceWhatsApp(panel.nombre.toLowerCase())}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Reservar ${panel.nombre} por WhatsApp`}
                    className="mt-4 inline-block bg-morado px-6 py-3 font-semibold text-white transition-colors hover:bg-morado-oscuro"
                  >
                    Reservar este servicio
                  </a>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
