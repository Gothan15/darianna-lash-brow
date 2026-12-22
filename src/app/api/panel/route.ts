import { NextResponse } from "next/server";
import { guardarCierre, guardarReservas, leerHorariosEspeciales, leerReservas } from "@/lib/reservas";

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
  return NextResponse.json({ reservas, horarios: await leerHorariosEspeciales() });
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

// Darianna elige hasta qué hora trabaja un día concreto (9 = cerrado).
export async function PUT(req: Request) {
  if (!autorizado(req)) return NextResponse.json({ error: "Clave incorrecta." }, { status: 401 });
  const { fecha, horaFin } = await req.json().catch(() => ({}));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(fecha)) || !Number.isInteger(horaFin) || horaFin < 9 || horaFin > 17)
    return NextResponse.json({ error: "Fecha u hora de cierre no válida." }, { status: 400 });
  await guardarCierre(fecha, horaFin);
  return NextResponse.json({ ok: true, horarios: await leerHorariosEspeciales() });
}
