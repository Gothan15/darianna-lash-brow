// Portada premium del nicho lash/brow: blanco frío dominante y un ojo en
// primer plano extremo mandando, como pieza de galería. El morado se
// comporta como tinta escasa: la cursiva que vende y el botón de reservar.
// Sin fondo oscuro, sin cinta, sin palabra que rota y sin depth map: en
// belleza premium la quietud y la foto grande venden más que el truco.
// La foto de portada es el resultado (ojo cerrado, pestaña marcada), no el
// proceso con guantes; el proceso va después, en la galería de servicios.

import Image from "next/image";
import { enlaceWhatsApp, negocio } from "@/data/negocio";

export default function Portada() {
  return (
    <section className="bg-blanco-frio text-tinta">
      {/* Cabecera fina de imprenta: nombre a la izquierda, datos a la
          derecha, filete debajo. Nada de barra de cristal. */}
      <header className="flex items-baseline justify-between gap-4 border-b border-linea px-5 py-5 sm:px-8 lg:px-14">
        <p className="font-titular text-xl font-semibold tracking-tight sm:text-2xl">
          {negocio.nombre}
        </p>
        <div className="flex items-baseline gap-6 text-sm">
          <p className="hidden text-gris-texto md:block">
            {negocio.horarioCorto}
          </p>
          <a
            href={enlaceWhatsApp()}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-morado underline decoration-2 underline-offset-6 hover:text-morado-oscuro"
          >
            Reservar
          </a>
        </div>
      </header>

      <div className="grid md:min-h-[calc(100svh-73px)] md:grid-cols-12">
        {/* Texto editorial a la izquierda con aire de verdad. */}
        <div className="order-2 flex flex-col justify-between px-5 pt-7 pb-8 sm:px-8 md:order-1 md:col-span-6 md:py-14 lg:col-span-5 lg:px-14">
          <div>
            <p className="text-sm font-medium text-gris-texto">
              Pestañas y cejas · Luyanó
            </p>
            <h1 className="mt-4 font-titular text-[2.55rem] leading-[0.98] font-medium tracking-[-0.01em] sm:text-7xl lg:text-[5.2rem]">
              Te despiertas ya{" "}
              <em className="text-morado italic">arreglada.</em>
            </h1>
            <p className="mt-5 max-w-md text-base sm:text-lg leading-relaxed text-gris-texto">
              Una hora acostada, con los ojos cerrados, y la mirada queda
              hecha: sin rímel cada mañana y sin maquillarte la ceja.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-4">
              <a
                href={enlaceWhatsApp()}
                target="_blank"
                rel="noopener noreferrer"
                className="boton-luz px-8 py-4 font-semibold text-white"
              >
                Reservar por WhatsApp
              </a>
              <a
                href="#servicios"
                className="font-semibold underline decoration-morado decoration-2 underline-offset-6 hover:text-morado"
              >
                Ver la carta y los precios
              </a>
            </div>
          </div>

          {/* Precio y horario en la primera pantalla también en móvil:
              fila de datos con filete, como pie de foto de revista. */}
          <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-linea pt-6">
            <div>
              <dt className="text-[13px] font-medium text-gris-texto">
                Pestañas
              </dt>
              <dd className="mt-1 font-titular text-3xl font-semibold tabular-nums">
                3 USD
              </dd>
            </div>
            <div>
              <dt className="text-[13px] font-medium text-gris-texto">
                Cejas 4K
              </dt>
              <dd className="mt-1 font-titular text-3xl font-semibold tabular-nums">
                4 USD
              </dd>
            </div>
            <div>
              <dt className="text-[13px] font-medium text-gris-texto">
                Horario
              </dt>
              <dd className="mt-2 text-sm leading-snug font-medium">
                Lun a sáb
                <br />
                9:00 a. m. a 5:00 p. m.
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-sm text-gris-texto">
            {negocio.direccion}, {negocio.zona}. Se paga en CUP al cambio del
            día.
          </p>
        </div>

        {/* El ojo a sangre: en móvil abre la página, en escritorio ocupa
            más de la mitad a toda altura. Encuadre sobre la línea de
            pestañas, que es la diagonal que vende el resultado. */}
        <figure className="relative order-1 h-[27svh] min-h-48 md:order-2 md:col-span-6 md:h-auto lg:col-span-7">
          <Image
            src="/images/stock-provisional-ojo-cerrado.jpg"
            alt="Primer plano extremo de un ojo cerrado con las pestañas marcadas"
            fill
            priority
            sizes="(max-width: 767px) 100vw, 58vw"
            className="object-cover object-[62%_42%]"
          />
          <figcaption className="absolute right-0 bottom-0 bg-blanco-frio px-4 py-2 text-[13px] font-medium text-gris-texto">
            El resultado, de cerca
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
