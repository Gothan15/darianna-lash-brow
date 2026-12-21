// Galería editorial del oficio, en vez del acordeón de paneles: dos fotos
// grandes desalineadas a propósito, como pliego de revista de belleza.
// Cada foto lleva su pie con servicio, efecto, precio y reserva, para que
// la clienta pueda señalar una y decir «este». Sin franjas sólidas sobre
// la foto ni texto encima: el pie va debajo, sobre blanco frío.
// Fotos de stock provisionales; al llegar las reales de Darianna se
// cambian las rutas y los pies, la composición se queda.

import Image from "next/image";
import { enlaceWhatsApp, precioVisible } from "@/data/negocio";

const piezas = [
  {
    servicio: "Pestañas de punto",
    efecto: "Se nota la mirada. Nadie sabe decir por qué.",
    precioUsd: 3,
    foto: "/images/stock-provisional-aplicando-pestanas.jpg",
    alt: "Aplicación de pestañas una a una con pinzas y parche bajo el ojo",
    encuadre: "object-[50%_38%]",
    clase: "md:col-span-7",
    alto: "h-[30rem] md:h-[42rem]",
  },
  {
    servicio: "Cejas 4K",
    efecto: "La ceja enmarca la cara, no pelea con ella.",
    precioUsd: 4,
    foto: "/images/stock-provisional-cejas-pinzas.jpg",
    alt: "Primer plano de una ceja trabajada con pinzas, con el diseño marcado",
    encuadre: "object-[50%_28%]",
    clase: "md:col-span-5 md:mt-32",
    alto: "h-[26rem] md:h-[34rem]",
  },
];

export default function Mirada() {
  return (
    <section className="px-5 py-20 sm:px-8 md:py-28 lg:px-14">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="max-w-xl font-titular text-4xl leading-[1.05] font-medium sm:text-6xl">
          El trabajo, de cerca.
        </h2>
        <p className="max-w-sm leading-relaxed text-gris-texto">
          Pinza, diseño marcado sobre la ceja y una hora con los ojos
          cerrados. Así se hace, sin prisa y sin maquillaje encima.
        </p>
      </div>

      <div className="mt-14 grid gap-12 md:grid-cols-12 md:gap-8">
        {piezas.map((pieza) => (
          <figure key={pieza.servicio} className={pieza.clase}>
            <div className={`relative overflow-hidden ${pieza.alto}`}>
              <Image
                src={pieza.foto}
                alt={pieza.alt}
                fill
                sizes="(max-width: 767px) 100vw, 55vw"
                className={`object-cover ${pieza.encuadre}`}
              />
            </div>
            <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-linea py-5">
              <div>
                <p className="font-titular text-3xl font-medium">
                  {pieza.servicio}
                </p>
                <p className="mt-1 text-gris-texto">{pieza.efecto}</p>
              </div>
              <div className="text-right">
                <p className="font-titular text-3xl font-semibold tabular-nums">
                  {precioVisible(pieza.precioUsd)}
                </p>
                <a
                  href={enlaceWhatsApp(pieza.servicio.toLowerCase())}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Reservar ${pieza.servicio} por WhatsApp`}
                  className="font-semibold text-morado underline decoration-2 underline-offset-6 hover:text-morado-oscuro"
                >
                  Reservar este
                </a>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
