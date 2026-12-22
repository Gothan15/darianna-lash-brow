"use client";

// Mapa con los colores de la casa (custom map style): MapLibre GL JS con
// teselas de OpenFreeMap sin clave, recoloreado capa a capa en morado,
// blanco frío, tinta y neutros. Carga diferida al acercarse a pantalla.
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { negocio } from "@/data/negocio";
import "maplibre-gl/dist/maplibre-gl.css";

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
        const maplibregl = await import("maplibre-gl");
        const estilo = await fetch("https://tiles.openfreemap.org/styles/liberty")
          .then((r) => r.json())
          .catch(() => null);
        if (estilo) {
          for (const capa of estilo.layers ?? []) {
            const id = String(capa.id).toLowerCase();
            capa.paint = capa.paint ?? {};
            if (capa.type === "fill" && id.includes("water")) capa.paint["fill-color"] = "#c9a6ec";
            else if (capa.type === "fill" && (id.includes("park") || id.includes("grass") || id.includes("wood")))
              capa.paint["fill-color"] = "#e7dcf5";
            else if (capa.type === "background") capa.paint["background-color"] = "#efe9f7";
            else if (capa.type === "fill" && id.includes("building")) capa.paint["fill-color"] = "#e3dcea";
            else if (capa.type === "line" && id.includes("casing"))
              capa.paint["line-color"] = "#b79ad9";
            else if (capa.type === "line" && (id.includes("motorway") || id.includes("trunk") || id.includes("primary")))
              capa.paint["line-color"] = "#6d28a8";
            else if (capa.type === "line") capa.paint["line-color"] = "#d9cdee";
            else if (capa.type === "symbol") {
              capa.paint["text-color"] = "#17121f";
              capa.paint["text-halo-color"] = "#f7f6f9";
              capa.paint["text-halo-width"] = 1.2;
            }
          }
        }
        const m = new maplibregl.Map({
          container: nodo,
          style: estilo ?? "https://tiles.openfreemap.org/styles/liberty",
          center: CENTRO,
          zoom: 16,
          attributionControl: { compact: true },
        });
        m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
        m.scrollZoom.disable();
        m.on("load", () => m.resize());
        const pin = document.createElement("div");
        pin.className = "pin-darianna";
        pin.setAttribute("aria-label", negocio.direccion);
        new maplibregl.Marker({ element: pin }).setLngLat(CENTRO).addTo(m);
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
