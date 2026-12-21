// Landing de una sola página. Orden pensado para la clienta que llega desde
// WhatsApp o Instagram: precio y horario primero, servicios con su reserva,
// cómo se aparta la cita, dónde queda y las dudas cortas al final.
// Testimonios y antes/después viven en Confianza, ocultos hasta que
// haya material real con nombre y permiso. Nada inventado.

import Image from "next/image";
import Link from "next/link";
import Portada from "@/components/Portada";
import Mirada from "@/components/Mirada";
import Confianza from "@/components/Confianza";
import {
  cupVisible,
  enlaceWhatsApp,
  negocio,
  precioVisible,
  serviciosCejas,
  serviciosPestanas,
  type Servicio,
} from "@/data/negocio";


// Frase de efecto por servicio, en cristiano: la clienta compra cómo se
// verá, no el nombre técnico. Sin superlativos ni humo.
const efectoPorServicio: Record<string, string> = {
  "Pestañas de punto": "La mirada hecha al despertar, sin rímel.",
  "Retoque de pestañas": "El mantenimiento: se repone lo que cayó.",
  "Retiro de pestañas": "Se quitan sin tirar de la tuya.",
  Desmaquillar: "Llegas con maquillaje y no pasa nada.",
  "Cejas 4K": "Diseño y definición, ceja enmarcada.",
  "Laminado de cejas": "Peinada y fija, sin maquillarla cada mañana.",
  "Depilación de cejas con cera": "Limpieza rápida del contorno.",
  "Tinte de cejas": "Color donde la ceja se ve rala.",
  "Depilación de cejas con pinzas": "Pelo a pelo, donde la cera no llega.",
};

// Fila de carta de servicios: nombre, duración, precio y reserva en una línea
// de lectura, separadas por filetes. Sin tarjetas: nada compite con el precio.
function FilaServicio({ servicio }: { servicio: Servicio }) {
  return (
    <li className="border-t border-linea py-6">
      {/* Línea de carta seria: nombre, puntos guía y precio alineado,
          como menú impreso. El precio manda al final de la línea. */}
      <div className="flex items-baseline gap-3">
        <h3 className="font-titular text-2xl font-medium sm:text-[1.7rem]">
          {servicio.nombre}
        </h3>
        <span
          aria-hidden="true"
          className="min-w-6 flex-1 border-b border-dotted border-gris-texto/50"
        />
        <p className="font-titular text-[1.65rem] font-semibold whitespace-nowrap tabular-nums sm:text-3xl">
          {precioVisible(servicio.precioUsd)}
        </p>
      </div>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <p className="max-w-md text-gris-texto">
          {efectoPorServicio[servicio.nombre]} 1 hora
          {servicio.nota ? `. ${servicio.nota}` : ""}. ≈{" "}
          {cupVisible(servicio.cupReferencia)}
        </p>
        <a
          href={enlaceWhatsApp(servicio.nombre.toLowerCase())}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Reservar ${servicio.nombre} por WhatsApp`}
          className="font-semibold text-morado underline decoration-2 underline-offset-6 hover:text-morado-oscuro"
        >
          Reservar
        </a>
      </div>
    </li>
  );
}

function GrupoServicios({
  titulo,
  servicios,
}: {
  titulo: string;
  servicios: Servicio[];
}) {
  return (
    <div>
      <h3 className="sr-only">{titulo}</h3>
      <p aria-hidden="true" className="font-titular text-3xl font-medium italic">
        {titulo}
      </p>
      <ul className="mt-2 border-b border-linea">
        {servicios.map((servicio) => (
          <FilaServicio key={servicio.nombre} servicio={servicio} />
        ))}
      </ul>
    </div>
  );
}

// Pasos reales de la reserva. Aquí la numeración sí es secuencia: cada paso
// va después del anterior, por eso lleva número y no es decoración.
const pasosReserva = [
  {
    titulo: "Escribe por WhatsApp",
    texto:
      "Toca el servicio que quieres y el mensaje sale ya escrito. Solo añade el día que te viene bien.",
  },
  {
    titulo: "Darianna confirma la hora",
    texto:
      "Atiende de lunes a sábado, de 9:00 a. m. a 5:00 p. m., y cada servicio ocupa una hora.",
  },
  {
    titulo: "Aparta con la seña",
    texto:
      "La cita se aparta con la mitad del precio del servicio. Al escribir, Darianna te dice cómo enviarla.",
  },
  {
    titulo: "Ven a tu hora",
    texto: `Te espera en ${negocio.direccion}, ${negocio.zona}.`,
  },
];

const preguntas = [
  {
    pregunta: "¿Atiende sin cita?",
    respuesta:
      "No: todo es con cita previa por WhatsApp, para que tu hora sea solo tuya.",
  },
  {
    pregunta: "¿Cuánto dura cada servicio?",
    respuesta: "Una hora, cualquiera de los de la lista.",
  },
  {
    pregunta: "¿Por qué la seña?",
    respuesta:
      "La mitad del servicio aparta tu hora en la agenda: esa hora deja de ofrecerse a otra clienta.",
  },
  {
    pregunta: "¿Cómo se paga?",
    respuesta:
      "En CUP, al cambio del día. Los precios en CUP de esta página son la referencia del 20 de diciembre de 2026.",
  },
  {
    pregunta: "¿El retoque siempre cuesta 2 USD?",
    respuesta:
      "Depende del estado en que lleguen las pestañas; Darianna te lo confirma al escribirle.",
  },
];

export default function Pagina() {
  return (
    <>
      <main>
        <Portada />

        <Mirada />

        {/* Servicios y precios */}
        <section id="servicios" className="border-t border-linea px-5 py-20 sm:px-8 md:py-28 lg:px-14">
          <div className="max-w-4xl">
            <h2 className="font-titular text-4xl leading-[1.05] font-medium sm:text-6xl">
              La carta, sin sorpresas.
            </h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-gris-texto">
              Cada servicio dura una hora y se aparta con la seña de la
              mitad. Precios en USD, se paga en CUP al cambio del día; el
              equivalente en CUP es la referencia del 20 de diciembre de
              2026.
            </p>
          </div>

          <div className="mt-12 grid gap-14 lg:grid-cols-2 lg:gap-20">
            <GrupoServicios titulo="Pestañas" servicios={serviciosPestanas} />
            <GrupoServicios titulo="Cejas" servicios={serviciosCejas} />
          </div>
        </section>

        {/* Confianza: testimonios y antes/después solo con material real.
            Hoy devuelve nada y no deja hueco en la página. */}
        <Confianza />

        {/* Tu primera cita: pasos reales en filas con filete, sin foto
            repetida. La numeración es secuencia de verdad. */}
        <section className="border-t border-linea px-5 py-20 sm:px-8 md:py-28 lg:px-14">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="font-titular ajuste-optico text-4xl leading-[1.05] font-medium sm:text-6xl">
              Tu primera cita.
            </h2>
            <p className="max-w-sm leading-relaxed text-gris-texto">
              Sin formulario y sin cuenta: escribes, Darianna confirma la
              hora y la cita se aparta con la seña de la mitad.
            </p>
          </div>
          <ol className="mt-14 grid gap-x-16 md:grid-cols-2">
            {pasosReserva.map((paso, indice) => (
              <li
                key={paso.titulo}
                className="flex gap-6 border-t border-linea py-8"
              >
                <span className="font-titular text-5xl font-medium text-morado tabular-nums">
                  {indice + 1}
                </span>
                <div>
                  <h3 className="font-titular text-2xl font-medium">
                    {paso.titulo}
                  </h3>
                  <p className="mt-2 max-w-md leading-relaxed text-gris-texto">
                    {paso.texto}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <a
            href={enlaceWhatsApp()}
            target="_blank"
            rel="noopener noreferrer"
            className="boton-luz mt-10 inline-block px-8 py-4 font-semibold text-white"
          >
            Escribir al {negocio.whatsappVisible}
          </a>
        </section>

        {/* Banda de foto a sangre antes de la dirección: la ceja con el
            diseño marcado, encuadre ancho de revista. */}
        <figure className="relative h-[52svh] min-h-96">
          <Image
            src="/images/stock-provisional-cejas-pinzas.jpg"
            alt="Ceja con el diseño marcado mientras se trabaja con pinzas"
            fill
            sizes="100vw"
            className="object-cover object-[50%_30%]"
          />
          <figcaption className="absolute bottom-0 left-0 bg-blanco-frio px-4 py-2 text-[13px] font-medium text-gris-texto">
            El diseño se marca antes de tocar un pelo
          </figcaption>
        </figure>

        {/* Ubicación y horario, en grande y sin caja. */}
        <section className="px-5 py-20 sm:px-8 md:py-28 lg:px-14">
          <h2 className="text-sm font-medium text-gris-texto">
            Dónde queda
          </h2>
          <p className="mt-6 max-w-4xl font-titular text-4xl leading-[1.08] font-medium text-balance sm:text-6xl">
            {negocio.direccion},{" "}
            Luyanó.
          </p>
          <p className="mt-4 text-lg text-gris-texto">{negocio.zona}</p>
          <dl className="mt-14 grid gap-x-16 sm:grid-cols-3">
            <div className="border-t border-linea py-5">
              <dt className="text-[13px] font-medium text-gris-texto">
                Horario
              </dt>
              <dd className="mt-2 text-lg font-medium">
                {negocio.horarioCorto}
              </dd>
            </div>
            <div className="border-t border-linea py-5">
              <dt className="text-[13px] font-medium text-gris-texto">
                Citas
              </dt>
              <dd className="mt-2 text-lg font-medium">
                Solo con cita previa, 1 hora por servicio
              </dd>
            </div>
            <div className="border-t border-linea py-5">
              <dt className="text-[13px] font-medium text-gris-texto">
                WhatsApp
              </dt>
              <dd className="mt-2 text-lg">
                <a
                  href={enlaceWhatsApp()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-morado underline decoration-2 underline-offset-6 hover:text-morado-oscuro"
                >
                  {negocio.whatsappVisible}
                </a>
              </dd>
            </div>
          </dl>
        </section>

        {/* Preguntas frecuentes con datos del negocio, sin relleno. */}
        <section className="border-t border-linea px-5 py-20 sm:px-8 md:py-28 lg:px-14">
          <div className="max-w-3xl">
            <h2 className="font-titular text-4xl leading-[1.05] font-medium sm:text-6xl">
              Antes de reservar.
            </h2>
            <div className="mt-10">
              {preguntas.map((item) => (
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

      <footer className="border-t border-linea px-5 pt-16 pb-10 sm:px-8 lg:px-14">
        <p className="font-titular text-[13vw] leading-[0.95] font-medium tracking-[-0.01em] whitespace-nowrap md:text-[7.5rem]">
          Darianna Lash &amp; Brow
        </p>
        <div className="mt-12 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-4 border-t border-linea pt-6 text-sm text-gris-texto">
          <p>
            {negocio.direccion}, {negocio.zona}
          </p>
          <p>
            {negocio.horario} · WhatsApp {negocio.whatsappVisible}
          </p>
          <p className="flex gap-6">
            <Link
              href="/privacidad"
              className="underline-offset-4 hover:text-morado hover:underline"
            >
              Privacidad
            </Link>
            <Link
              href="/terminos"
              className="underline-offset-4 hover:text-morado hover:underline"
            >
              Términos de reserva
            </Link>
          </p>
        </div>
        <p className="mt-6 max-w-xl text-sm leading-relaxed text-gris-texto">
          Fotografías provisionales de Pexels (Antoni Shkraba, Nataliya
          Vaitkevich y Angela Roma), a cambiar por trabajos reales de Darianna.
        </p>
      </footer>

      {/* Botón fijo solo en móvil: la reserva siempre a un toque,
          sin tapar el pie gracias al hueco que deja globals.css. */}
      <a
        href={enlaceWhatsApp()}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed inset-x-0 bottom-0 z-10 bg-morado px-3 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-center text-[15px] font-semibold whitespace-nowrap text-white md:hidden"
      >
        Reservar por WhatsApp: {negocio.whatsappVisible}
      </a>
    </>
  );
}
