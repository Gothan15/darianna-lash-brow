"use client";

// Portada premium con los tres efectos que Gothan eligió en el espacio mock,
// portados tal cual se eligieron, no reinterpretados:
// 1. Kinetic typography: «Te despiertas ya arreglada / lista / sin rímel»,
//    la cursiva en la palabra que rota porque es la que vende. Dos vueltas
//    y se detiene, como en el mock: nada se mueve para siempre.
// 2. Parallax ligero de capas: foto, titular y cinta se mueven a distinta
//    velocidad con el scroll. Atenuado en móvil, apagado con
//    prefers-reduced-motion. El scroll nunca se secuestra.
// 3. La cinta morada de abajo se mueve con el dedo del visitante, no sola.
// Datos en las esquinas y espacio vacío de verdad (paso premium de Alex
// Goga adaptado): nombre y horario arriba, precio abajo, foto protagonista
// a la derecha con sombra de contacto real. Sin palabra gigante de marca:
// aquí manda el resultado y reservar.

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { enlaceWhatsApp, negocio } from "@/data/negocio";
import FotoProfundidad from "@/components/FotoProfundidad";

const palabras = ["arreglada.", "lista.", "sin rímel."];

// Curva fuerte de salida, de Emil Kowalski: la interfaz responde al instante
// y aterriza suave. Nada de ease-in, que se siente lento al arrancar.
const salidaSuave = [0.23, 1, 0.32, 1] as const;

export default function Portada() {
  const seccion = useRef<HTMLElement>(null);
  const menosMovimiento = useReducedMotion();

  // Palabra que rota: dos vueltas completas y se queda en «arreglada.».
  // Con prefers-reduced-motion no rota: la frase se lee entera y quieta.
  const [indice, setIndice] = useState(0);
  useEffect(() => {
    if (menosMovimiento) return;
    let pasos = 0;
    const temporizador = setInterval(() => {
      pasos += 1;
      setIndice(pasos % palabras.length);
      if (pasos >= palabras.length * 2) clearInterval(temporizador);
    }, 2400);
    return () => clearInterval(temporizador);
  }, [menosMovimiento]);

  // Parallax de capas ligado al scroll de la portada. En móvil el recorrido
  // se atenúa a menos de la mitad: se nota la profundidad sin marear ni
  // tapar precio, horario o botón.
  const [esMovil, setEsMovil] = useState(false);
  useEffect(() => {
    const consulta = window.matchMedia("(max-width: 767px)");
    const actualizar = () => setEsMovil(consulta.matches);
    actualizar();
    consulta.addEventListener("change", actualizar);
    return () => consulta.removeEventListener("change", actualizar);
  }, []);

  const { scrollYProgress } = useScroll({
    target: seccion,
    offset: ["start start", "end start"],
  });
  const factor = menosMovimiento ? 0 : esMovil ? 0.35 : 1;
  const fotoY = useTransform(scrollYProgress, [0, 1], [0, 64 * factor]);
  const titularY = useTransform(scrollYProgress, [0, 1], [0, -28 * factor]);
  const cintaX = useTransform(scrollYProgress, [0, 1], [0, -180 * factor]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={seccion}
        className="relative flex flex-col overflow-hidden bg-tinta text-blanco-frio md:block"
      >
        {/* Foto protagonista: en escritorio ocupa la derecha a toda altura,
            con sombra de contacto hacia el texto, como luz de estudio.
            En móvil va debajo del botón, sin empujar precio ni horario
            fuera de la primera pantalla. */}
        <div className="relative order-2 h-64 overflow-hidden sm:h-80 md:absolute md:inset-y-0 md:right-0 md:order-none md:h-auto md:w-[42%] md:shadow-[-32px_0_64px_rgba(23,18,31,0.5)]">
          <motion.div style={{ y: fotoY }} className="absolute inset-0 scale-110">
            {/* Depth map parallax de Capa Zero sobre la foto protagonista:
                guantes y pinzas cerca, pelo lejos. Mapa sintético hecho
                para esta foto provisional; con la foto real de Darianna
                hay que rehacer el mapa o apagar el interruptor. */}
            <FotoProfundidad
              src="/images/stock-provisional-cejas-pinzas.jpg"
              mapaProfundidad="/images/profundidad-portada.jpg"
              alt="Primer plano de una ceja trabajada con pinzas"
            />
          </motion.div>
        </div>

        <div className="relative order-1 flex flex-col md:min-h-svh md:w-[58%]">
          {/* Datos en las esquinas de arriba: nombre a la izquierda,
              horario y reserva a la derecha. */}
          <header className="flex items-baseline justify-between gap-4 px-5 pt-6 sm:px-8 lg:px-14 lg:pt-9">
            <p className="font-titular text-xl font-semibold tracking-tight sm:text-2xl">
              {negocio.nombre}
            </p>
            <div className="flex items-baseline gap-6">
              <p className="hidden text-sm text-blanco-frio/70 lg:block">
                {negocio.horarioCorto}
              </p>
              <a
                href={enlaceWhatsApp()}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-morado-claro underline decoration-2 underline-offset-6 hover:text-white"
              >
                Reservar
              </a>
            </div>
          </header>

          {/* Titular cinético con aire alrededor: el espacio vacío es parte
              del diseño, no un hueco por rellenar. */}
          <motion.div
            style={{ y: titularY }}
            className="flex flex-1 flex-col justify-center px-5 pt-12 pb-10 sm:px-8 md:py-16 lg:px-14"
          >
            <h1
              aria-label="Te despiertas ya arreglada."
              className="font-titular text-[2.85rem] leading-[1.04] font-medium text-balance sm:text-6xl lg:text-7xl"
            >
              <span aria-hidden="true">
                Te despiertas
                <br />
                ya{" "}
                {/* Todas las palabras ocupan la misma casilla: la más larga
                    marca el ancho y el titular nunca salta al rotar. */}
                <span className="inline-grid align-baseline">
                  {palabras.map((palabra, i) => (
                    <span
                      key={palabra}
                      className="invisible col-start-1 row-start-1 text-morado-claro italic"
                    >
                      {palabra}
                    </span>
                  ))}
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={palabras[indice]}
                      initial={{ opacity: 0, y: "0.35em", filter: "blur(3px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: "-0.35em", filter: "blur(3px)" }}
                      transition={{ duration: 0.45, ease: salidaSuave }}
                      className="col-start-1 row-start-1 text-morado-claro italic"
                    >
                      {palabras[indice]}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-relaxed text-blanco-frio/80 sm:text-lg">
              Pestañas de punto y cejas en {negocio.direccion}, Luyanó. Una
              hora acostada y sales sin maquillarte la mirada cada mañana.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              <a
                href={enlaceWhatsApp()}
                target="_blank"
                rel="noopener noreferrer"
                className="boton-luz px-7 py-4 font-semibold text-white"
              >
                Reservar por WhatsApp
              </a>
              <a
                href="#servicios"
                className="font-medium underline decoration-morado-claro decoration-2 underline-offset-6 hover:text-morado-claro"
              >
                Ver todos los precios
              </a>
            </div>
          </motion.div>

          {/* Datos en la esquina de abajo: precio ancla y horario, en la
              primera pantalla también en móvil. */}
          <div className="px-5 pb-10 sm:px-8 lg:px-14 lg:pb-12">
            <div className="flex flex-wrap items-baseline gap-x-10 gap-y-3 border-t border-blanco-frio/20 pt-6">
              <p>
                <span className="font-titular text-4xl font-semibold tabular-nums">
                  3 USD
                </span>{" "}
                <span className="text-blanco-frio/70">pestañas de punto</span>
              </p>
              <p>
                <span className="font-titular text-4xl font-semibold tabular-nums">
                  4 USD
                </span>{" "}
                <span className="text-blanco-frio/70">cejas 4K</span>
              </p>
              <p className="text-sm text-blanco-frio/70">
                {negocio.horario} Se paga en CUP al cambio del día.
              </p>
            </div>
          </div>
        </div>

        {/* Cinta morada del mock: se desplaza con el scroll, no sola.
            Sin puntitos entre palabras, que es señal de Alex. */}
        <div
          aria-hidden="true"
          className="relative order-3 overflow-hidden bg-morado py-3 text-white [mask-image:linear-gradient(90deg,transparent,black_28px,black_calc(100%-28px),transparent)]"
        >
          <motion.p
            style={{ x: cintaX }}
            className="font-titular text-lg font-medium whitespace-nowrap"
          >
            {Array.from({ length: 4 })
              .map(
                () =>
                  "Pestañas de punto 3 USD / Cejas 4K 4 USD / Laminado 3 USD / Cita previa de lunes a sábado / ",
              )
              .join("")}
          </motion.p>
        </div>
      </section>
    </MotionConfig>
  );
}
