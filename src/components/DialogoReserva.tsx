"use client";

// Diálogo de reserva: nombre, contacto, tratamiento, fecha y horas libres
// de ese día en tiempo real. Al enviar queda pendiente de que Darianna la
// confirme y aparte con la seña; el turno ya sale ocupado para las demás.

import { useCallback, useEffect, useRef, useState } from "react";
import { enlaceWhatsApp, serviciosCejas, serviciosPestanas } from "@/data/negocio";

const tratamientos = [...serviciosPestanas, ...serviciosCejas].map((s) => s.nombre);

function hoyHabana() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Havana" }).format(new Date());
}

export function abrirReserva(tratamiento?: string) {
  window.dispatchEvent(new CustomEvent("abrir-reserva", { detail: tratamiento }));
}

export default function DialogoReserva() {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [nombre, setNombre] = useState("");
  const [contacto, setContacto] = useState("");
  const [tratamiento, setTratamiento] = useState(tratamientos[0]);
  const [fecha, setFecha] = useState(hoyHabana());
  const [hora, setHora] = useState("");
  const [horas, setHoras] = useState<string[]>([]);
  const [ocupadas, setOcupadas] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [listo, setListo] = useState(false);

  const cargarHoras = useCallback(async (dia: string) => {
    const r = await fetch(`/api/reservas?fecha=${dia}`, { cache: "no-store" });
    const datos = await r.json();
    setHoras(datos.horas ?? []);
    setOcupadas(datos.ocupadas ?? []);
    setHora("");
  }, []);

  useEffect(() => {
    const abrir = (e: Event) => {
      const elegido = (e as CustomEvent<string>).detail;
      if (elegido && tratamientos.includes(elegido)) setTratamiento(elegido);
      setListo(false); setError("");
      cargarHoras(fecha);
      dialogo.current?.showModal();
    };
    window.addEventListener("abrir-reserva", abrir);
    return () => window.removeEventListener("abrir-reserva", abrir);
  }, [cargarHoras, fecha]);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setEnviando(true);
    const r = await fetch("/api/reservas", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre, contacto, tratamiento, fecha, hora }),
    });
    const datos = await r.json().catch(() => ({}));
    setEnviando(false);
    if (!r.ok) { setError(datos.error ?? "No se pudo reservar. Inténtalo otra vez."); cargarHoras(fecha); return; }
    setListo(true);
  }

  const domingo = Boolean(fecha) && new Date(`${fecha}T12:00:00Z`).getUTCDay() === 0;

  return (
    <dialog ref={dialogo} aria-labelledby="titulo-reserva"
      className="m-auto w-[min(30rem,calc(100vw-2rem))] bg-blanco-frio p-0 text-tinta backdrop:bg-tinta/60">
      <div className="max-h-[90svh] overflow-y-auto p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id="titulo-reserva" className="font-titular text-3xl font-semibold">Reservar tu hora</h2>
          <button type="button" onClick={() => dialogo.current?.close()}
            aria-label="Cerrar" className="text-2xl leading-none text-gris-texto hover:text-tinta">×</button>
        </div>

        {listo ? (
          <div className="mt-6">
            <p className="leading-relaxed">
              Tu turno quedó apartado: <strong>{tratamiento}</strong>, el {fecha} a las {hora}.
              Darianna te confirma por tu número y te dice cómo enviar la seña de la mitad.
            </p>
            <a href={enlaceWhatsApp(tratamiento.toLowerCase())} target="_blank" rel="noopener noreferrer"
              className="boton-luz mt-6 inline-block px-6 py-3 font-semibold text-white">
              Avisarle también por WhatsApp
            </a>
          </div>
        ) : (
          <form onSubmit={enviar} className="mt-6 grid gap-5">
            <label className="grid gap-1 text-sm font-medium">Tu nombre
              <input required value={nombre} onChange={(e) => setNombre(e.target.value)}
                autoComplete="name" className="border border-linea bg-white px-3 py-3 text-base" />
            </label>
            <label className="grid gap-1 text-sm font-medium">Número de contacto
              <input required value={contacto} onChange={(e) => setContacto(e.target.value)}
                type="tel" autoComplete="tel" placeholder="63 28 72 39"
                className="border border-linea bg-white px-3 py-3 text-base" />
            </label>
            <label className="grid gap-1 text-sm font-medium">Tratamiento
              <select value={tratamiento} onChange={(e) => setTratamiento(e.target.value)}
                className="border border-linea bg-white px-3 py-3 text-base">
                {tratamientos.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-medium">Día
              <input required type="date" min={hoyHabana()} value={fecha}
                onChange={(e) => { setFecha(e.target.value); cargarHoras(e.target.value); }}
                className="border border-linea bg-white px-3 py-3 text-base" />
            </label>
            <fieldset>
              <legend className="text-sm font-medium">Hora libre ese día</legend>
              {domingo ? (
                <p className="mt-2 text-sm text-gris-texto">Los domingos no se atiende. Elige otro día.</p>
              ) : (
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {horas.map((h) => {
                    const ocupada = ocupadas.includes(h);
                    return (
                      <button key={h} type="button" disabled={ocupada} onClick={() => setHora(h)}
                        aria-pressed={hora === h}
                        className={`py-3 font-medium tabular-nums ${ocupada
                          ? "cursor-not-allowed bg-linea/50 text-gris-texto line-through"
                          : hora === h ? "bg-morado text-white" : "border border-linea bg-white hover:border-morado"}`}>
                        {h}
                      </button>
                    );
                  })}
                </div>
              )}
              <p className="mt-2 text-sm text-gris-texto">Cada turno dura una hora. Las tachadas ya están ocupadas.</p>
            </fieldset>
            {error && <p role="alert" className="text-sm font-medium text-red-800">{error}</p>}
            <button type="submit" disabled={enviando || !hora || domingo}
              className="boton-luz px-6 py-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
              {enviando ? "Apartando tu turno…" : "Apartar este turno"}
            </button>
            <p className="text-sm text-gris-texto">La cita se confirma con la seña de la mitad del servicio.</p>
          </form>
        )}
      </div>
    </dialog>
  );
}
