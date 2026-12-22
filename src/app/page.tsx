// Landing de una sola página. Orden pensado para la clienta que llega desde
// WhatsApp o Instagram: precio y horario primero, servicios con su reserva,
// cómo se aparta la cita, dónde queda y las dudas cortas al final.
// Testimonios y antes/después viven en Confianza, ocultos hasta que
// haya material real con nombre y permiso. Nada inventado.

import Image from "next/image";
import Link from "next/link";
import Portada from "@/components/Portada";
import Acordeon from "@/components/Acordeon";
import Confianza from "@/components/Confianza";
import FotoRevelada from "@/components/FotoRevelada";
import BotonReserva from "@/components/BotonReserva";
import { Button } from "@/components/ui/button";
import { tasaUsdHoy, type TasaDia } from "@/lib/tasa";
import {
  cupVisible,
  enlaceWhatsApp,
  negocio,
  precioVisible,
  serviciosCejas,
  serviciosPestanas,
  type Servicio,
} from "@/data/negocio";

// Fila editorial de servicio: nombre, duración, precio y reserva en una línea
// de lectura, separadas por filetes. Sin tarjetas: nada compite con el precio.
function FilaServicio({ servicio, tasa }: { servicio: Servicio; tasa: TasaDia }) {
  return (
    <li className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-t border-linea py-5 sm:grid-cols-[1fr_auto_auto] sm:gap-x-10">
      <div>
        <h3 className="font-titular text-2xl font-medium">{servicio.nombre}</h3>
        <p className="mt-1 text-sm text-gris-texto">
          1 hora{servicio.nota ? `. ${servicio.nota}` : ""}
        </p>
      </div>
      <p className="text-right">
        <span className="font-titular text-3xl font-semibold">
          {precioVisible(servicio.precioUsd)}
        </span>
        <span className="block text-sm text-gris-texto">
          ≈ {cupVisible(tasa ? Math.round(servicio.precioUsd * tasa.valor / 10) * 10 : servicio.cupReferencia)}
        </span>
      </p>
    </li>
  );
}

function GrupoServicios({
  titulo,
  servicios,
  tasa,
}: {
  titulo: string;
  servicios: Servicio[];
  tasa: TasaDia;
}) {
  return (
    <div>
      <h3 className="sr-only">{titulo}</h3>
      <p aria-hidden="true" className="font-titular text-xl font-medium">
        {titulo}
      </p>
      <ul className="mt-2 border-b border-linea">
        {servicios.map((servicio) => (
          <FilaServicio key={servicio.nombre} servicio={servicio} tasa={tasa} />
        ))}
      </ul>
    </div>
  );
}

// Pasos reales de la reserva, sin números: Gothan los quitó el 2026-12-21,
// el orden se lee solo y el número grande dolía más que ayudaba.
const pasosReserva = [
  {
    titulo: "Elige tratamiento y hora aquí",
    texto:
      "Toca «Reservar tu hora», marca uno o varios tratamientos y escoge el día y una hora libre. Las ocupadas salen tachadas.",
  },
  {
    titulo: "Deja tu nombre y tu número",
    texto:
      "Con eso tu turno queda apartado en la agenda, de lunes a sábado, de 9:00 a. m. a 5:00 p. m.",
  },
  {
    titulo: "Confirma con la seña",
    texto:
      "La lashista te escribe a tu número y te dice cómo enviar la mitad del precio. Con la seña, tu cita queda confirmada.",
  },
  {
    titulo: "Ven a tu hora",
    texto: `Te espera en ${negocio.direccion}, ${negocio.zona}.`,
  },
];

function preguntasDe(tasa: TasaDia) {
  return [
  {
    pregunta: "¿Atiende sin cita?",
    respuesta:
      "No: todo es con cita previa. Apartas tu hora aquí en la página y queda solo para ti. Si tienes una duda, el WhatsApp sigue abierto.",
  },
  {
    pregunta: "¿Cuánto dura cada servicio?",
    respuesta:
      "El tiempo depende del tratamiento. La agenda aparta una hora por cada uno, y si el tuyo necesita más, la lashista reserva más de una hora para ti, para darte el mejor servicio posible sin apuro.",
  },
  {
    pregunta: "¿Por qué la seña?",
    respuesta:
      "La mitad del servicio aparta tu hora en la agenda: esa hora deja de ofrecerse a otra clienta.",
  },
  {
    pregunta: "¿Cómo se paga?",
    respuesta:
      tasa
        ? `En CUP a la tasa de hoy (${tasa.valor} CUP por USD, elTOQUE), que es la que ves junto a cada precio, o en USD si lo prefieres.`
        : "En CUP al cambio del día de tu cita, o en USD si lo prefieres.",
  },
  {
    pregunta: "¿El retoque siempre cuesta 2 USD?",
    respuesta:
      "Depende del estado en que lleguen las pestañas; la lashista te lo confirma al escribirle.",
  },
  ];
}

export default async function Pagina() {
  const tasa = await tasaUsdHoy();
  return (
    <>
      <main>
        <Portada />

        <Acordeon />

        {/* Servicios y precios */}
        <section id="servicios" className="px-5 py-16 sm:px-8 md:py-24 lg:px-14">
          <div className="lg:flex lg:items-end lg:justify-between lg:gap-16">
            <h2 className="font-titular text-4xl font-semibold sm:text-5xl">
              Servicios y precios
            </h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-gris-texto lg:mt-0 lg:max-w-md lg:text-right">
              Precios en USD y su equivalente en CUP. Se paga en CUP o en
              USD.
            </p>
          </div>

          <div className="mt-12 grid gap-14 lg:grid-cols-2 lg:gap-20">
            <GrupoServicios titulo="Pestañas" servicios={serviciosPestanas} tasa={tasa} />
            <GrupoServicios titulo="Cejas" servicios={serviciosCejas} tasa={tasa} />
          </div>
        </section>

        {/* Confianza: testimonios y antes/después solo con material real.
            Hoy devuelve nada y no deja hueco en la página. */}
        <Confianza />

        {/* Cómo reservar, en claro: la portada ya es el bloque negro y
            cada zona se comporta distinto al bajar. */ }
        <section className="bg-[#f3edf9]">
          <div className="grid md:grid-cols-12">
            <div className="px-5 py-16 sm:px-8 md:col-span-7 md:py-24 lg:px-14">
              <h2 className="font-titular ajuste-optico text-4xl font-semibold sm:text-5xl">
                Cómo reservar
              </h2>
              <ol className="mt-12 space-y-10">
                {pasosReserva.map((paso) => (
                  <li key={paso.titulo} className="border-t border-linea pt-6 first:border-t-0 first:pt-0">
                    <div>
                      <h3 className="font-titular text-2xl font-medium">
                        {paso.titulo}
                      </h3>
                      <p className="mt-2 max-w-lg leading-relaxed text-gris-texto">
                        {paso.texto}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
              <Button asChild variant="outline" className="mt-14 h-auto rounded-[10px] border-morado/40 bg-transparent px-7 py-4 font-semibold text-morado hover:bg-morado/5 hover:text-morado-oscuro">
                <a href={enlaceWhatsApp()} target="_blank" rel="noopener noreferrer">
                  Preguntar por WhatsApp al {negocio.whatsappVisible}
                </a>
              </Button>
            </div>
            <div className="relative min-h-80 md:col-span-5">
              <FotoRevelada
                src="/images/stock-provisional-aplicando-pestanas.jpg"
                alt="Aplicación de pestañas con pinzas y parche bajo el ojo"
                encuadre="object-[50%_35%]"
              />
            </div>
          </div>
        </section>

        {/* Ubicación y horario */}
        <section className="grid md:grid-cols-12">
          <div className="relative order-2 min-h-72 md:order-1 md:col-span-5">
            <FotoRevelada
              src="/images/stock-provisional-ojo-cerrado.jpg"
              alt="Primer plano de un ojo cerrado con las pestañas marcadas"
              encuadre="object-[60%_45%]"
            />
          </div>
          <div className="order-1 flex flex-col justify-center px-5 py-16 sm:px-8 md:order-2 md:col-span-7 md:py-24 lg:px-14">
            <h2 className="font-titular text-4xl font-semibold sm:text-5xl">
              Dónde queda
            </h2>
            <p className="mt-8 font-titular text-3xl leading-snug font-medium text-balance sm:text-4xl">
              {negocio.direccion}
            </p>
            <p className="mt-3 text-lg text-gris-texto">{negocio.zona}</p>

            <dl className="mt-12 w-full">
              <div className="flex items-baseline justify-between gap-6 border-t border-linea py-4">
                <dt className="font-medium">Horario</dt>
                <dd className="text-right text-gris-texto">{negocio.horarioCorto}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-6 border-t border-linea py-4">
                <dt className="font-medium">Citas</dt>
                <dd className="text-right text-gris-texto">
                  Solo con cita previa, apartada aquí en la página
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-6 border-y border-linea py-4">
                <dt className="font-medium">WhatsApp</dt>
                <dd className="text-right">
                  <a
                    href={enlaceWhatsApp()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-morado underline decoration-2 underline-offset-6 hover:text-morado-oscuro"
                  >
                    {negocio.whatsappVisible}
                  </a>
                </dd>
              </div>
            </dl>
            <Button asChild variant="ghost" className="mt-6 h-auto self-start rounded-[10px] px-4 py-2 font-semibold text-morado hover:bg-morado/5 hover:text-morado-oscuro"><a href="https://maps.app.goo.gl/4PWK2UGEVY4w3DyHA" target="_blank" rel="noopener noreferrer">Cómo llegar en Google Maps</a></Button>
          </div>
        </section>

        {/* Preguntas frecuentes con datos del negocio, sin relleno. */}
        <section className="px-5 py-16 sm:px-8 md:py-24 lg:px-14">
          <div className="lg:grid lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <h2 className="font-titular text-4xl font-semibold sm:text-5xl">
                Antes de reservar
              </h2>
              <p className="mt-4 max-w-md leading-relaxed text-gris-texto">
                Lo que preguntan las clientas antes de apartar su hora. Si
                falta algo, escríbele a la lashista por WhatsApp al{" "}
                {negocio.whatsappVisible}.
              </p>
            </div>
            <div className="mt-10 lg:col-span-7 lg:mt-0">
              {preguntasDe(tasa).map((item) => (
                <details
                  key={item.pregunta}
                  className="group border-t border-linea last:border-b"
                >
                  <summary className="cursor-pointer list-none py-5 font-titular text-2xl font-medium marker:hidden hover:text-morado [&::-webkit-details-marker]:hidden">
                    {item.pregunta}
                    <span
                      aria-hidden="true"
                      className="float-right font-texto text-xl text-morado group-open:hidden"
                    >
                      +
                    </span>
                    <span
                      aria-hidden="true"
                      className="float-right hidden font-texto text-xl text-morado group-open:inline"
                    >
                      −
                    </span>
                  </summary>
                  <p className="max-w-2xl pb-6 leading-relaxed text-gris-texto">
                    {item.respuesta}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-tinta px-5 py-14 text-blanco-frio sm:px-8 lg:px-14">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-titular text-4xl font-semibold">{negocio.nombre}</p>
            <p className="mt-3 max-w-sm leading-relaxed text-blanco-frio/75">
              Pestañas y cejas con cita previa en Luyanó. Te despiertas ya
              arreglada.
            </p>
          </div>
          <div className="lg:col-span-4">
            <p className="font-medium">Dónde y cuándo</p>
            <p className="mt-3 leading-relaxed text-blanco-frio/75">
              {negocio.direccion}, {negocio.zona}
            </p>
            <p className="mt-1 text-blanco-frio/75">{negocio.horario}</p>
            <p className="mt-1 text-blanco-frio/75">
              WhatsApp {negocio.whatsappVisible}
            </p>
          </div>
          <div className="lg:col-span-3">
            <p className="font-medium">Legal</p>
            <p className="mt-3 flex flex-col gap-2 text-sm text-blanco-frio/75">
              <Link href="/privacidad" className="underline-offset-4 hover:text-morado-claro hover:underline">
                Privacidad
              </Link>
              <Link href="/terminos" className="underline-offset-4 hover:text-morado-claro hover:underline">
                Términos de reserva
              </Link>
            </p>
            <p className="mt-6 text-sm leading-relaxed text-blanco-frio/60">
              Fotografías provisionales de Pexels (Antoni Shkraba, Nataliya
              Vaitkevich y Angela Roma), a cambiar por trabajos reales de
              Darianna.
            </p>
          </div>
        </div>
      </footer>

      {/* Botón fijo solo en móvil: la reserva siempre a un toque,
          sin tapar el pie gracias al hueco que deja globals.css. */}
      <BotonReserva className="boton-luz barra-reserva fixed inset-x-0 bottom-0 z-10 cursor-pointer px-3 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-center text-[15px] font-semibold text-white md:hidden">
        Reservar tu hora
      </BotonReserva>
    </>
  );
}
