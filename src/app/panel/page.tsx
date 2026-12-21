"use client";

// Panel privado de Darianna: entra con su clave y ve todos sus turnos.
// La clave se comprueba en el servidor, nunca viaja en el código público.

import { useState } from "react";

type Reserva = {
  id: string; nombre: string; contacto: string; tratamiento: string;
  fecha: string; hora: string; estado: string;
};

export default function Panel() {
  const [clave, setClave] = useState("");
  const [reservas, setReservas] = useState<Reserva[] | null>(null);
  const [error, setError] = useState("");

  async function entrar(e: React.FormEvent) {
    e.preventDefault(); setError("");
    const r = await fetch("/api/panel", { headers: { "x-panel-clave": clave }, cache: "no-store" });
    const datos = await r.json().catch(() => ({}));
    if (!r.ok) { setError(datos.error ?? "No se pudo entrar."); return; }
    setReservas(datos.reservas);
  }

  async function cambiar(id: string, estado: string) {
    await fetch("/api/panel", {
      method: "PATCH", headers: { "Content-Type": "application/json", "x-panel-clave": clave },
      body: JSON.stringify({ id, estado }),
    });
    setReservas((prev) => prev?.map((r) => (r.id === id ? { ...r, estado } : r)) ?? null);
  }

  if (!reservas) return (
    <main className="mx-auto max-w-md px-5 py-20">
      <h1 className="font-titular text-4xl font-semibold">Panel de Darianna</h1>
      <p className="mt-3 text-gris-texto">Solo para ti: aquí ves y organizas tus turnos.</p>
      <form onSubmit={entrar} className="mt-8 grid gap-4">
        <label className="grid gap-1 text-sm font-medium">Tu clave
          <input type="password" required value={clave} onChange={(e) => setClave(e.target.value)}
            autoComplete="current-password" className="border border-linea bg-white px-3 py-3 text-base" />
        </label>
        {error && <p role="alert" className="text-sm font-medium text-red-800">{error}</p>}
        <button className="boton-luz px-6 py-4 font-semibold text-white">Entrar</button>
      </form>
    </main>
  );

  return (
    <main className="mx-auto max-w-4xl px-5 py-16">
      <h1 className="font-titular text-4xl font-semibold">Tus turnos</h1>
      {reservas.length === 0 && <p className="mt-6 text-gris-texto">Todavía no hay reservas.</p>}
      <ul className="mt-8">
        {reservas.map((r) => (
          <li key={r.id} className="flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-linea py-5">
            <p className="font-titular text-2xl font-semibold tabular-nums">{r.fecha} · {r.hora}</p>
            <p><strong>{r.nombre}</strong> — {r.tratamiento} · {r.contacto}</p>
            <p className="text-sm text-gris-texto">{r.estado}</p>
            <span className="flex gap-4">
              {r.estado !== "confirmada" && (
                <button onClick={() => cambiar(r.id, "confirmada")} className="font-medium text-morado underline underline-offset-4">Confirmar</button>)}
              {r.estado !== "cancelada" && (
                <button onClick={() => cambiar(r.id, "cancelada")} className="font-medium text-red-800 underline underline-offset-4">Cancelar</button>)}
            </span>
          </li>
        ))}
      </ul>
    </main>
  );
}
