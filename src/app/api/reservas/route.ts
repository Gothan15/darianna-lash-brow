import { NextResponse } from "next/server";
import {
  HORAS, guardarReservas, horasOcupadas, leerReservas, validarTurno,
} from "@/lib/reservas";

// Disponibilidad pública de un día: solo horas, ningún dato de clientas.
export async function GET(req: Request) {
  const fecha = new URL(req.url).searchParams.get("fecha") ?? "";
  const ocupadas = await horasOcupadas(fecha);
  return NextResponse.json({ fecha, horas: HORAS, ocupadas });
}

export async function POST(req: Request) {
  const datos = await req.json().catch(() => null);
  const nombre = String(datos?.nombre ?? "").trim();
  const contacto = String(datos?.contacto ?? "").trim();
  const tratamiento = String(datos?.tratamiento ?? "").trim();
  const fecha = String(datos?.fecha ?? "");
  const hora = String(datos?.hora ?? "");
  if (nombre.length < 2) return NextResponse.json({ error: "Escribe tu nombre." }, { status: 400 });
  if (contacto.replace(/\D/g, "").length < 8)
    return NextResponse.json({ error: "Escribe un número de contacto válido." }, { status: 400 });
  if (!tratamiento) return NextResponse.json({ error: "Elige el tratamiento." }, { status: 400 });
  const problema = validarTurno(fecha, hora);
  if (problema) return NextResponse.json({ error: problema }, { status: 400 });
  if ((await horasOcupadas(fecha)).includes(hora))
    return NextResponse.json({ error: "Ese turno se acaba de ocupar. Elige otra hora." }, { status: 409 });
  const reservas = await leerReservas();
  const reserva = {
    id: crypto.randomUUID(), nombre, contacto, tratamiento, fecha, hora,
    estado: "pendiente" as const, creada: new Date().toISOString(),
  };
  reservas.push(reserva);
  await guardarReservas(reservas);
  return NextResponse.json({ ok: true, reserva: { fecha, hora, tratamiento } });
}
