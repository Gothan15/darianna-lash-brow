import { NextResponse } from "next/server";
import { guardarReservas, leerReservas } from "@/lib/reservas";

// Panel de Darianna: solo con su clave, que vive en el servidor.
function autorizado(req: Request) {
  const clave = process.env.PANEL_CLAVE;
  return Boolean(clave) && req.headers.get("x-panel-clave") === clave;
}

export async function GET(req: Request) {
  if (!process.env.PANEL_CLAVE)
    return NextResponse.json({ error: "Panel sin clave configurada en el servidor." }, { status: 503 });
  if (!autorizado(req)) return NextResponse.json({ error: "Clave incorrecta." }, { status: 401 });
  const reservas = (await leerReservas()).sort((a, b) =>
    `${a.fecha}${a.hora}`.localeCompare(`${b.fecha}${b.hora}`));
  return NextResponse.json({ reservas });
}

export async function PATCH(req: Request) {
  if (!autorizado(req)) return NextResponse.json({ error: "Clave incorrecta." }, { status: 401 });
  const { id, estado } = await req.json().catch(() => ({}));
  if (!["pendiente", "confirmada", "cancelada"].includes(estado))
    return NextResponse.json({ error: "Estado no válido." }, { status: 400 });
  const reservas = await leerReservas();
  const reserva = reservas.find((r) => r.id === id);
  if (!reserva) return NextResponse.json({ error: "Reserva no encontrada." }, { status: 404 });
  reserva.estado = estado;
  try {
    await guardarReservas(reservas);
  } catch {
    return NextResponse.json(
      { error: "Ese turno ya lo ocupa otra reserva activa." }, { status: 409 });
  }
  return NextResponse.json({ ok: true });
}
