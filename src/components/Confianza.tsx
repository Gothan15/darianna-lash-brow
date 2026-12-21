"use client";

// Confianza y antes/después, listos para material real y ocultos hasta
// que exista. Receta de Capa Zero con su freno: prueba social solo real,
// sin testimonios inventados ni resultados fingidos con stock.
// - Testimonios: aparecen cuando negocio.ts traiga frases con nombre y
//   permiso. Hoy la lista está vacía y esta sección no existe en la página.
// - Antes/después: cruce al toque con el mismo encuadre en las dos fotos.
//   Sin par real de Darianna, tampoco se renderiza.

import Image from "next/image";
import { useState } from "react";
import { antesDespues, testimonios } from "@/data/negocio";

function ParAntesDespues({
  antes,
  despues,
  alt,
  servicio,
}: (typeof antesDespues)[number]) {
  const [mostrarDespues, setMostrarDespues] = useState(false);
  return (
    <figure>
      <button
        type="button"
        aria-pressed={mostrarDespues}
        aria-label={`${servicio}: tocar para ver ${mostrarDespues ? "el antes" : "el después"}`}
        onClick={() => setMostrarDespues((v) => !v)}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-tinta"
      >
        <Image
          src={antes}
          alt={`${alt}, antes`}
          fill
          sizes="(max-width: 767px) 100vw, 40vw"
          className="object-cover"
        />
        {/* El después cruza encima sin mover un píxel de encuadre. */}
        <Image
          src={despues}
          alt={`${alt}, después`}
          fill
          sizes="(max-width: 767px) 100vw, 40vw"
          className={`object-cover transition-opacity duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            mostrarDespues ? "opacity-100" : "opacity-0"
          }`}
        />
        <span className="absolute bottom-4 left-4 bg-tinta px-3 py-1 text-sm font-semibold text-blanco-frio">
          {mostrarDespues ? "Después" : "Antes"}
        </span>
      </button>
      <figcaption className="mt-3 text-sm text-gris-texto">
        {servicio}. Toca la foto para cruzar al {mostrarDespues ? "antes" : "después"}.
      </figcaption>
    </figure>
  );
}

export default function Confianza() {
  // Sin material real no hay sección: ni hueco ni relleno.
  if (testimonios.length === 0 && antesDespues.length === 0) return null;

  return (
    <section className="border-t border-linea px-5 py-16 sm:px-8 md:py-24 lg:px-14">
      <h2 className="font-titular ajuste-optico text-4xl font-medium sm:text-5xl">
        Clientas que ya se despiertan <em className="text-morado">arregladas</em>
      </h2>

      {antesDespues.length > 0 && (
        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {antesDespues.map((par) => (
            <ParAntesDespues key={par.servicio} {...par} />
          ))}
        </div>
      )}

      {testimonios.length > 0 && (
        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {testimonios.map((testimonio) => (
            <blockquote key={testimonio.nombre} className="border-t-2 border-morado pt-6">
              <p className="font-titular text-2xl leading-snug font-medium">
                «{testimonio.frase}»
              </p>
              <footer className="mt-4 text-sm text-gris-texto">
                {testimonio.nombre}
                {testimonio.servicio ? `, ${testimonio.servicio}` : ""}
              </footer>
            </blockquote>
          ))}
        </div>
      )}
    </section>
  );
}
