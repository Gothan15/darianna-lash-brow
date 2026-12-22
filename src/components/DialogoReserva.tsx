"use client";

// Diálogo de reserva con componentes de shadcn/ui (Dialog, Calendar,
// Input, Label, Select, Button) e iconos de lucide-react, como manda
// la regla de Gothan: componentes hechos por humanos, no inventados.

import { useCallback, useEffect, useState } from "react";
import { es } from "date-fns/locale";
import { CalendarClock, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { enlaceWhatsApp, serviciosCejas, serviciosPestanas } from "@/data/negocio";

const tratamientos = [...serviciosPestanas, ...serviciosCejas].map((s) => s.nombre);

function aFecha(dia: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Havana" }).format(dia);
}

export function abrirReserva(tratamiento?: string) {
  window.dispatchEvent(new CustomEvent("abrir-reserva", { detail: tratamiento }));
}

export default function DialogoReserva() {
  const [abierto, setAbierto] = useState(false);
  const [nombre, setNombre] = useState("");
  const [contacto, setContacto] = useState("");
  const [tratamiento, setTratamiento] = useState(tratamientos[0]);
  const [dia, setDia] = useState<Date>(new Date());
  const [hora, setHora] = useState("");
  const [horas, setHoras] = useState<string[]>([]);
  const [ocupadas, setOcupadas] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [listo, setListo] = useState(false);
  const fecha = aFecha(dia);

  const cargarHoras = useCallback(async (f: string) => {
    const r = await fetch(`/api/reservas?fecha=${f}`, { cache: "no-store" });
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
      body: JSON.stringify({ nombre, contacto, tratamiento, fecha, hora }),
    });
    const datos = await r.json().catch(() => ({}));
    setEnviando(false);
    if (!r.ok) { setError(datos.error ?? "No se pudo reservar. Inténtalo otra vez."); cargarHoras(fecha); return; }
    setListo(true);
  }

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogContent className="max-h-[92svh] overflow-y-auto rounded-3xl bg-blanco-frio text-tinta sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-titular text-3xl font-semibold">Reservar tu hora</DialogTitle>
          <DialogDescription className="text-gris-texto">
            Elige día y hora libre. La cita se confirma con la seña de la mitad.
          </DialogDescription>
        </DialogHeader>

        {listo ? (
          <div>
            <p className="leading-relaxed">
              Tu turno quedó apartado: <strong>{tratamiento}</strong>, el {fecha} a las {hora}.
              Darianna te confirma por tu número y te dice cómo enviar la seña.
            </p>
            <Button asChild className="boton-luz mt-6 h-auto rounded-[10px] px-6 py-3 text-white">
              <a href={enlaceWhatsApp(tratamiento.toLowerCase())} target="_blank" rel="noopener noreferrer">
                <MessageCircle /> Avisarle también por WhatsApp
              </a>
            </Button>
          </div>
        ) : (
          <form onSubmit={enviar} className="grid gap-5">
            <div className="grid gap-2">
              <Label htmlFor="reserva-nombre">Tu nombre</Label>
              <Input id="reserva-nombre" required value={nombre} autoComplete="name"
                onChange={(e) => setNombre(e.target.value)} className="h-12 rounded-xl bg-white text-base" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="reserva-contacto">Número de contacto</Label>
              <Input id="reserva-contacto" required value={contacto} type="tel" autoComplete="tel"
                placeholder="+53 63287239" onChange={(e) => setContacto(e.target.value)}
                className="h-12 rounded-xl bg-white text-base" />
            </div>
            <div className="grid gap-2">
              <Label>Tratamiento</Label>
              <Select value={tratamiento} onValueChange={setTratamiento}>
                <SelectTrigger className="h-12 w-full rounded-xl bg-white text-base">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {tratamientos.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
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
                  const ocupada = ocupadas.includes(h);
                  return (
                    <Button key={h} type="button" disabled={ocupada} onClick={() => setHora(h)}
                      variant={hora === h ? "default" : "outline"}
                      className={`h-11 rounded-[10px] tabular-nums ${ocupada ? "line-through opacity-50" : ""} ${hora === h ? "bg-morado text-white hover:bg-morado-oscuro" : "bg-white"}`}>
                      {h}
                    </Button>
                  );
                })}
              </div>
              <p className="mt-2 text-sm text-gris-texto">Cada turno dura una hora. Las tachadas ya están ocupadas.</p>
            </fieldset>
            {error && <p role="alert" className="text-sm font-medium text-red-800">{error}</p>}
            <Button type="submit" disabled={enviando || !hora}
              className="boton-luz h-auto rounded-[10px] px-6 py-4 text-base font-semibold text-white">
              {enviando ? "Apartando tu turno…" : "Apartar este turno"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
