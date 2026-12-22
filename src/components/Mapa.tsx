"use client";

// Mapa con los colores de la casa (custom map style): MapLibre GL JS con
// teselas de OpenFreeMap sin clave, recoloreado capa a capa en morado,
// blanco frío, tinta y neutros. Carga diferida al acercarse a pantalla.
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { negocio } from "@/data/negocio";
import "leaflet/dist/leaflet.css";

const CENTRO: [number, number] = [-82.3587, 23.1064]; // Compromiso y Reforma, Luyanó

export default function Mapa() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const nodo = ref.current;
    if (!nodo) return;
    let mapa: { remove: () => void } | null = null;
    const observador = new IntersectionObserver(
      async (entradas) => {
        if (!entradas[0].isIntersecting || mapa) return;
        observador.disconnect();
        const L = await import("leaflet");
        const m = L.map(nodo, { scrollWheelZoom: false, attributionControl: true })
          .setView([CENTRO[1], CENTRO[0]], 16);
        L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
          maxZoom: 19,
        }).addTo(m);
        const pin = L.divIcon({ className: "", html: '<div class="pin-darianna"></div>', iconSize: [26, 26], iconAnchor: [13, 24] });
        L.marker([CENTRO[1], CENTRO[0]], { icon: pin, title: negocio.direccion }).addTo(m);
        setTimeout(() => m.invalidateSize(), 300);
        mapa = m;
      },
      { rootMargin: "300px" },
    );
    observador.observe(nodo);
    return () => {
      observador.disconnect();
      mapa?.remove();
    };
  }, []);

  return (
    <section className="px-5 py-16 sm:px-8 md:py-24 lg:px-14">
      <h2 className="font-titular text-4xl font-semibold sm:text-5xl">
        Llega sin <em className="text-morado">perderte</em>
      </h2>
      <div className="relative mt-10 overflow-hidden rounded-[10px] shadow-[0_24px_60px_-24px_rgba(109,40,168,0.45)]">
        <div ref={ref} className="h-[420px] w-full bg-[#f3edf9]" role="img" aria-label={`Mapa de ${negocio.direccion}, ${negocio.zona}`} />
        <div className="absolute bottom-4 left-4 max-w-xs rounded-[10px] bg-blanco-frio/95 px-5 py-4 shadow-lg">
          <p className="font-titular text-xl font-semibold">{negocio.nombre}</p>
          <p className="mt-1 text-sm text-gris-texto">
            {negocio.direccion}, {negocio.zona}. {negocio.horario}
          </p>
          <Button asChild variant="ghost" className="mt-2 h-auto rounded-[10px] px-3 py-1.5 font-semibold text-morado hover:bg-morado/5 hover:text-morado-oscuro">
            <a href="https://maps.app.goo.gl/4PWK2UGEVY4w3DyHA" target="_blank" rel="noopener noreferrer">
              Cómo llegar en Google Maps
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
