"use client";
// Panel privado de Darianna con componentes shadcn/ui: Card, Badge, Button.
import { useMemo, useState } from "react";
import { CalendarDays, CalendarX2, Check, Clock, Loader2, Lock, Phone, Sparkles, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Reserva = { id: string; nombre: string; contacto: string; tratamiento: string; fecha: string; hora: string; estado: string; duracion?: number };
const DIAS = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
const MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];

function fechaLegible(fecha: string) {
  const d = new Date(`${fecha}T12:00:00`);
  const clave = (x: Date) => `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,"0")}-${String(x.getDate()).padStart(2,"0")}`;
  const hoy = new Date(); const manana = new Date(hoy); manana.setDate(hoy.getDate()+1);
  if (fecha === clave(hoy)) return "Hoy";
  if (fecha === clave(manana)) return "Mañana";
  return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
}
function horaLegible(hora: string) {
  const h = Number(hora.slice(0,2));
  return `${h % 12 === 0 ? 12 : h % 12}:00 ${h < 12 ? "a. m." : "p. m."}`;
}

export default function Panel() {
  const [clave, setClave] = useState("");
  const [reservas, setReservas] = useState<Reserva[] | null>(null);
  const [error, setError] = useState("");
  const [entrando, setEntrando] = useState(false);
  const [cambiando, setCambiando] = useState<string | null>(null);
  const [horarios, setHorarios] = useState<{ fecha: string; hora_fin: number }[]>([]);
  const [diaHorario, setDiaHorario] = useState("");
  const [cierreHorario, setCierreHorario] = useState("17");
  const [guardandoHorario, setGuardandoHorario] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault(); setError(""); setEntrando(true);
    const r = await fetch("/api/panel", { headers: { "x-panel-clave": clave }, cache: "no-store" });
    const datos = await r.json().catch(() => ({}));
    setEntrando(false);
    if (!r.ok) { setError(datos.error ?? "No se pudo entrar."); return; }
    setReservas(datos.reservas);
    setHorarios(datos.horarios ?? []);
  }
  async function cambiar(id: string, estado: string) {
    setCambiando(id);
    await fetch("/api/panel", { method: "PATCH", headers: { "Content-Type": "application/json", "x-panel-clave": clave }, body: JSON.stringify({ id, estado }) });
    setReservas((prev) => prev?.map((r) => (r.id === id ? { ...r, estado } : r)) ?? null);
    setCambiando(null);
  }
  async function guardarHorario(e: React.FormEvent) {
    e.preventDefault(); if (!diaHorario) return; setGuardandoHorario(true);
    const r = await fetch("/api/panel", { method: "PUT", headers: { "Content-Type": "application/json", "x-panel-clave": clave }, body: JSON.stringify({ fecha: diaHorario, horaFin: Number(cierreHorario) }) });
    const datos = await r.json().catch(() => ({}));
    if (r.ok) setHorarios(datos.horarios ?? []);
    setGuardandoHorario(false);
  }
  const grupos = useMemo(() => {
    const mapa = new Map<string, Reserva[]>();
    for (const r of reservas ?? []) { if (!mapa.has(r.fecha)) mapa.set(r.fecha, []); mapa.get(r.fecha)!.push(r); }
    return [...mapa.entries()].sort(([a],[b]) => a.localeCompare(b));
  }, [reservas]);
  const activas = (reservas ?? []).filter((r) => r.estado !== "cancelada").length;

  if (!reservas) return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 py-16">
      <p className="flex items-center gap-2 text-sm font-medium text-morado"><Lock className="size-4" aria-hidden="true" /> Solo para la lashista</p>
      <h1 className="mt-3 font-titular text-5xl font-semibold">Panel de Darianna</h1>
      <p className="mt-3 leading-relaxed text-gris-texto">Aquí ves tus turnos, los confirmas y los cancelas. La hora que canceles vuelve a salir libre en la página.</p>
      <Card className="mt-8"><CardContent>
        <form onSubmit={entrar} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="clave">Tu clave</Label>
            <Input id="clave" type="password" required value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="current-password" className="h-12 text-base" />
          </div>
          {error && <p role="alert" className="text-sm font-medium text-red-800">{error}</p>}
          <Button type="submit" disabled={entrando} className="boton-luz h-12 text-base font-semibold">
            {entrando && <Loader2 className="animate-spin" aria-hidden="true" />}{entrando ? "Entrando…" : "Entrar"}
          </Button>
        </form>
      </CardContent></Card>
    </main>
  );

  return (
    <main className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-morado"><Sparkles className="size-4" aria-hidden="true" /> Darianna Lash &amp; Brow</p>
          <h1 className="mt-2 font-titular text-5xl font-semibold">Tus turnos</h1>
        </div>
        <Badge variant="secondary" className="px-3 py-1 text-sm">{activas === 1 ? "1 turno activo" : `${activas} turnos activos`}</Badge>
      </header>

      <Card className="mt-10"><CardHeader>
        <CardTitle className="font-titular text-2xl">Horario de un día</CardTitle>
        <CardDescription>Elige un día y hasta qué hora trabajas. Sirve para feriados: puedes cerrar entero o salir más temprano, y la página deja de ofrecer esas horas.</CardDescription>
      </CardHeader><CardContent>
        <form onSubmit={guardarHorario} className="flex flex-wrap items-end gap-3">
          <div className="grid gap-2"><Label htmlFor="dia-horario">Día</Label>
            <Input id="dia-horario" type="date" required value={diaHorario} onChange={(e) => setDiaHorario(e.target.value)} className="h-11" /></div>
          <div className="grid gap-2"><Label>Hasta</Label>
            <Select value={cierreHorario} onValueChange={setCierreHorario}>
              <SelectTrigger className="h-11 w-52"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="9">Cerrado ese día</SelectItem>
                {[10,11,12,13,14,15,16].map((h) => <SelectItem key={h} value={String(h)}>{horaLegible(`${String(h).padStart(2,"0")}:00`)}</SelectItem>)}
                <SelectItem value="17">Horario normal, 5:00 p. m.</SelectItem>
              </SelectContent>
            </Select></div>
          <Button type="submit" disabled={guardandoHorario || !diaHorario} className="boton-luz h-11 font-semibold">
            {guardandoHorario && <Loader2 className="animate-spin" aria-hidden="true" />}Guardar horario
          </Button>
        </form>
        {horarios.length > 0 && (
          <ul className="mt-4 grid gap-1 text-sm text-gris-texto">
            {horarios.map((h) => <li key={h.fecha} className="capitalize">{fechaLegible(h.fecha)}: {Number(h.hora_fin) <= 9 ? "cerrado" : `hasta las ${horaLegible(`${String(h.hora_fin).padStart(2,"0")}:00`)}`}</li>)}
          </ul>)}
      </CardContent></Card>

      {reservas.length === 0 && (
        <Card className="mt-10"><CardContent className="flex flex-col items-center gap-3 py-14 text-center">
          <CalendarX2 className="size-10 text-morado-claro" aria-hidden="true" />
          <p className="font-titular text-2xl font-medium">Todavía no hay reservas</p>
          <p className="max-w-sm text-gris-texto">Cuando una clienta aparte su hora en la página, su turno aparece aquí con nombre, contacto y tratamiento.</p>
        </CardContent></Card>
      )}

      {grupos.map(([fecha, delDia]) => (
        <section key={fecha} className="mt-10">
          <h2 className="flex items-center gap-2 font-titular text-3xl font-semibold capitalize">
            <CalendarDays className="size-6 text-morado" aria-hidden="true" />{fechaLegible(fecha)}
            <span className="font-texto text-sm font-normal text-gris-texto">{delDia.filter((r) => r.estado !== "cancelada").length} {delDia.filter((r) => r.estado !== "cancelada").length === 1 ? "turno" : "turnos"}</span>
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {delDia.map((r) => (
              <Card key={r.id} className={r.estado === "cancelada" ? "opacity-55" : undefined}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <CardTitle className="flex items-center gap-2 font-titular text-3xl tabular-nums"><Clock className="size-6 text-morado" aria-hidden="true" />{horaLegible(r.hora)}</CardTitle>
                    <Badge variant={r.estado === "confirmada" ? "default" : "secondary"} className={r.estado === "cancelada" ? "bg-red-100 text-red-900" : undefined}>{r.estado}</Badge>
                  </div>
                  <CardDescription className="text-base"><strong className="text-tinta">{r.nombre}</strong> · {r.tratamiento}{(r.duracion ?? 1) > 1 && ` · ${r.duracion} horas seguidas`}</CardDescription>
                </CardHeader>
                <CardContent>
                  <a href={`https://wa.me/${r.contacto.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-medium text-morado underline decoration-2 underline-offset-4 hover:text-morado-oscuro">
                    <Phone className="size-4" aria-hidden="true" />{r.contacto.replace(/^(\+53)(\d+)$/, "$1 $2")}
                  </a>
                  {r.estado !== "cancelada" && (<>
                    <Separator className="my-4" />
                    <div className="flex gap-3">
                      {r.estado !== "confirmada" && (
                        <Button onClick={() => cambiar(r.id, "confirmada")} disabled={cambiando === r.id} className="boton-luz flex-1 font-semibold">
                          {cambiando === r.id ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Check aria-hidden="true" />}Confirmar
                        </Button>)}
                      <Button variant="outline" onClick={() => cambiar(r.id, "cancelada")} disabled={cambiando === r.id} className="flex-1 border-red-300 font-medium text-red-800 hover:bg-red-50">
                        <X aria-hidden="true" /> Cancelar turno
                      </Button>
                      <Button asChild variant="ghost" className="flex-1 font-medium text-morado hover:bg-morado/5 hover:text-morado-oscuro">
                        <a href={`https://wa.me/${r.contacto.replace(/\D/g, "")}?text=${encodeURIComponent(`Hola ${r.nombre}, soy Darianna. Tu cita del ${fechaLegible(r.fecha)} a las ${horaLegible(r.hora)} quedó cancelada. Escríbeme y apartamos otra hora que te convenga.`)}`} target="_blank" rel="noopener noreferrer">
                          Avisar por WhatsApp
                        </a>
                      </Button>
                    </div>
                  </>)}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
