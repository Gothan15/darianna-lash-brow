"use client";

// Diálogo de reserva con componentes de shadcn/ui (Dialog, Calendar,
// Input, Label, Select, Button) e iconos de lucide-react, como manda
// la regla de Gothan: componentes hechos por humanos, no inventados.

import { useCallback, useEffect, useState } from "react";
import { es } from "date-fns/locale";
import { CalendarClock, Clock3, MessageCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { PhoneInput } from "@/components/ui/phone-input";
import { isValidPhoneNumber } from "react-phone-number-input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { cupVisible, enlaceWhatsAppReserva, listaNatural, precioVisible, serviciosCejas, serviciosPestanas } from "@/data/negocio";

const servicios = [...serviciosPestanas, ...serviciosCejas];
const tratamientos = servicios.map((s) => s.nombre);

function aFecha(dia: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Havana" }).format(dia);
}

// Primer día con turno apartable: de noche o en domingo, el diálogo abre
// ya en el próximo día laborable en vez de enseñar horas muertas.
function primerDiaReservable() {
  const dia = new Date();
  if (dia.getHours() >= 16) dia.setDate(dia.getDate() + 1);
  while (dia.getDay() === 0) dia.setDate(dia.getDate() + 1);
  return dia;
}

function fechaHoraLegible(fecha: string, hora: string) {
  const dia = new Date(`${fecha}T12:00:00`).toLocaleDateString("es-CU", {
    weekday: "long", day: "numeric", month: "long",
  });
  const h = Number(hora.slice(0, 2));
  return `el ${dia} a las ${h % 12 === 0 ? 12 : h % 12}:00 ${h < 12 ? "de la mañana" : "de la tarde"}`;
}

export function abrirReserva(tratamiento?: string) {
  window.dispatchEvent(new CustomEvent("abrir-reserva", { detail: tratamiento }));
}

export default function DialogoReserva() {
  const [abierto, setAbierto] = useState(false);
  const [nombre, setNombre] = useState("");
  const [contacto, setContacto] = useState("");
  const [elegidos, setElegidos] = useState<string[]>([tratamientos[0]]);
  const [dia, setDia] = useState<Date>(primerDiaReservable);
  const [hora, setHora] = useState("");
  const [horas, setHoras] = useState<string[]>([]);
  const [ocupadas, setOcupadas] = useState<string[]>([]);
  const [pasadas, setPasadas] = useState<string[]>([]);
  const [cierre, setCierre] = useState(17);
  const [error, setError] = useState("");
  const [tasa, setTasa] = useState<number | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [listo, setListo] = useState(false);
  const fecha = aFecha(dia);

  const cargarHoras = useCallback(async (f: string) => {
    const r = await fetch(`/api/reservas?fecha=${f}`, { cache: "no-store" });
    const datos = await r.json();
    setHoras(datos.horas ?? []);
    setOcupadas(datos.ocupadas ?? []);
    setPasadas(datos.pasadas ?? []);
    setCierre(datos.cierre ?? 17);
    setHora("");
  }, []);

  useEffect(() => {
    fetch("/api/tasa").then((r) => r.json()).then((d) => setTasa(d.valor ?? null)).catch(() => {});
  }, []);

  useEffect(() => {
    const abrir = (e: Event) => {
      const elegido = (e as CustomEvent<string>).detail;
      if (elegido && tratamientos.includes(elegido)) setElegidos([elegido]);
      setListo(false); setError("");
      cargarHoras(aFecha(dia));
      setAbierto(true);
    };
    window.addEventListener("abrir-reserva", abrir);
    return () => window.removeEventListener("abrir-reserva", abrir);
  }, [cargarHoras, dia]);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setEnviando(true);
    const r = await fetch("/api/reservas", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre, contacto, tratamientos: elegidos, fecha, hora }),
    });
    const datos = await r.json().catch(() => ({}));
    setEnviando(false);
    if (!r.ok) { setError(datos.error ?? "No se pudo reservar. Inténtalo otra vez."); cargarHoras(fecha); return; }
    if (datos.token) { localStorage.setItem("darianna-token", datos.token); window.dispatchEvent(new Event("cita-apartada")); }
    setListo(true);
  }

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogContent className="sin-barra max-h-[92svh] overflow-y-auto rounded-3xl border-0 bg-blanco-frio p-6 text-tinta shadow-[0_24px_64px_-16px_rgba(23,18,31,0.45)] sm:max-w-md sm:p-8">
        <DialogHeader>
          <DialogTitle className="font-titular text-3xl font-semibold">Reservar tu hora</DialogTitle>
          <DialogDescription className="text-gris-texto">
            Elige día y hora libre. La cita se confirma con la seña de la mitad.
          </DialogDescription>
        </DialogHeader>

        {listo ? (
          <div>
            <p className="leading-relaxed">
              Tu turno quedó apartado: <strong>{listaNatural(elegidos.map((t) => t.toLowerCase()))}</strong>, {fechaHoraLegible(fecha, hora)}.
              Darianna te confirma por tu número y te dice cómo enviar la seña.
              Al abrir esta página verás tu cita arriba, sin crear cuenta.
            </p>
            <Button asChild className="boton-luz mt-6 h-auto rounded-[10px] px-6 py-3 text-white">
              <a href={enlaceWhatsAppReserva(nombre, elegidos, fecha, hora)} target="_blank" rel="noopener noreferrer">
                <MessageCircle /> Avisarle también por WhatsApp
              </a>
            </Button>
          </div>
        ) : (
          <form onSubmit={enviar} className="grid gap-5">
            <div className="grid gap-2">
              <Label htmlFor="reserva-nombre">Tu nombre</Label>
              <Input id="reserva-nombre" required minLength={2} maxLength={60} value={nombre} autoComplete="name"
                onChange={(e) => setNombre(e.target.value)} className="h-12 rounded-xl bg-white text-base" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="reserva-contacto">Número de contacto</Label>
              <PhoneInput id="reserva-contacto" value={contacto} onChange={setContacto} />
              {contacto && !isValidPhoneNumber(contacto) && (
                <p role="alert" className="text-sm font-medium text-red-800">
                  Ese número no parece válido: en Cuba son 8 dígitos tras el +53.
                </p>
              )}
            </div>
            <fieldset>
              <legend className="flex items-center gap-2 text-sm font-medium">
                <Sparkles className="size-4 text-morado" /> Tratamientos
              </legend>
              <p className="mt-1 text-sm text-gris-texto">
                Puedes agendar varios en la misma visita: cada uno ocupa una hora seguida.
              </p>
              <div className="mt-3 grid gap-2">
                {servicios.map((servicio) => {
                  const marcado = elegidos.includes(servicio.nombre);
                  return (
                    <label key={servicio.nombre}
                      className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-colors ${marcado ? "border-morado bg-[#f3edf9]" : "border-linea bg-white hover:border-morado/50"}`}>
                      <Checkbox checked={marcado}
                        onCheckedChange={(v) => setElegidos((prev) =>
                          v ? [...prev, servicio.nombre] : prev.filter((t) => t !== servicio.nombre))}
                        className="size-5 rounded-md data-[state=checked]:border-morado data-[state=checked]:bg-morado" />
                      <span className="flex-1 font-medium">{servicio.nombre}</span>
                      <span className="font-titular text-lg font-semibold tabular-nums">
                        {precioVisible(servicio.precioUsd)}
                      </span>
                    </label>
                  );
                })}
              </div>
              {elegidos.length > 0 && (
                <p className="mt-3 flex items-center gap-2 text-sm text-gris-texto">
                  <Clock3 className="size-4" />
                  {elegidos.length} {elegidos.length === 1 ? "hora" : "horas seguidas"} · total{" "}
                  {precioVisible(
                    servicios
                      .filter((x) => elegidos.includes(x.nombre))
                      .reduce((suma, x) => suma + Math.round(x.precioUsd * 100), 0) / 100,
                  )}
                  {tasa &&
                    ` · ${cupVisible(Math.round(
                      ((servicios
                        .filter((x) => elegidos.includes(x.nombre))
                        .reduce((suma, x) => suma + Math.round(x.precioUsd * 100), 0) / 100) * tasa) / 10,
                    ) * 10)}`}
                </p>
              )}
            </fieldset>
            <div className="grid gap-2">
              <Label>Día</Label>
              <Calendar mode="single" locale={es} selected={dia} required
                onSelect={(d) => { if (d) { setDia(d); cargarHoras(aFecha(d)); } }}
                disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0)) || d.getDay() === 0}
                className="w-full rounded-2xl border border-linea bg-white [--cell-size:2.6rem]" />
            </div>
            <fieldset>
              <legend className="flex items-center gap-2 text-sm font-medium">
                <CalendarClock className="size-4" /> Hora libre ese día
              </legend>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {horas.map((h) => {
                  const bloque = horas.slice(horas.indexOf(h), horas.indexOf(h) + elegidos.length);
                  const motivo = Number(h.slice(0, 2)) >= cierre
                    ? "cerrado"
                    : ocupadas.includes(h)
                    ? "ocupada"
                    : pasadas.includes(h)
                      ? "ya pasó"
                      : Number(h.slice(0, 2)) + elegidos.length > cierre ||
                          bloque.some((x) => ocupadas.includes(x) || pasadas.includes(x))
                        ? "no cabe"
                        : "";
                  return (
                    <Button key={h} type="button" disabled={Boolean(motivo)} onClick={() => setHora(h)}
                      variant={hora === h ? "default" : "outline"}
                      className={`h-11 rounded-[10px] tabular-nums ${motivo === "ocupada" ? "border-red-200 bg-red-50 text-red-900 line-through opacity-70" : motivo ? "text-gris-texto line-through opacity-60" : ""} ${hora === h ? "bg-morado text-white hover:bg-morado-oscuro" : motivo ? "" : "bg-white"}`}>
                      <span className="flex flex-col leading-tight">
                        {h}
                        {motivo && <span className="text-[10px] font-medium no-underline">{motivo}</span>}
                      </span>
                    </Button>
                  );
                })}
              </div>
              {elegidos.length > 8 && (
                <p role="alert" className="mt-3 rounded-[10px] bg-red-50 px-3 py-2 text-sm font-medium text-red-900">
                  Marcaste {elegidos.length} tratamientos: son {elegidos.length} horas seguidas y el día solo tiene 8. Quita alguno o repártelos en dos visitas.
                </p>
              )}
              {elegidos.length > 0 && elegidos.length <= 8 && horas.length > 0 && horas.every((h) => ocupadas.includes(h) || pasadas.includes(h) || Number(h.slice(0, 2)) + elegidos.length > cierre || horas.slice(horas.indexOf(h), horas.indexOf(h) + elegidos.length).some((x) => ocupadas.includes(x) || pasadas.includes(x))) && (
                <p role="alert" className="mt-3 rounded-[10px] bg-red-50 px-3 py-2 text-sm font-medium text-red-900">
                  Ese día no quedan {elegidos.length} {elegidos.length === 1 ? "hora libre" : "horas libres seguidas"}. Prueba otro día.
                </p>
              )}
              <p className="mt-2 text-sm text-gris-texto">Cada turno dura una hora. Las horas <span className="font-medium text-red-900 line-through">tachadas en rojo</span> ya están reservadas y las grises ya pasaron.</p>
            </fieldset>
            {error && <p role="alert" className="text-sm font-medium text-red-800">{error}</p>}
            <Button type="submit" disabled={enviando || !hora || elegidos.length === 0 || elegidos.length > 8 || nombre.trim().length < 2 || !isValidPhoneNumber(contacto)}
              className="boton-luz h-auto rounded-[10px] px-6 py-4 text-base font-semibold text-white">
              {enviando ? "Apartando tu turno…" : "Apartar este turno"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
