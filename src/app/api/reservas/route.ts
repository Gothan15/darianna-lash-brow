import { NextResponse } from "next/server";
import {
  HORAS, ahoraHabana, crearReserva, horasOcupadas, horasPasadas, guardarToken, leerCierre, leerReservas, nuevoToken, validarTurno,
} from "@/lib/reservas";
import { serviciosCejas, serviciosPestanas } from "@/data/negocio";
import { avisarDarianna, fechaLegible } from "@/lib/telegram";

const TRATAMIENTOS = [...serviciosPestanas, ...serviciosCejas].map((s) => s.nombre);

// Disponibilidad pública de un día: solo horas, ningún dato de clientas.
export async function GET(req: Request) {
  const fecha = new URL(req.url).searchParams.get("fecha") ?? "";
  const ocupadas = await horasOcupadas(fecha);
  return NextResponse.json({ fecha, horas: HORAS, ocupadas, pasadas: horasPasadas(fecha), cierre: await leerCierre(fecha) });
}

export async function POST(req: Request) {
  const datos = await req.json().catch(() => null);
  const nombre = String(datos?.nombre ?? "").trim();
  const contacto = String(datos?.contacto ?? "").trim();
  const lista: unknown[] = Array.isArray(datos?.tratamientos) ? datos.tratamientos : [datos?.tratamiento];
  const tratamientos: string[] = [...new Set(lista.map((t: unknown) => String(t ?? "").trim()))];
  const tratamiento = tratamientos.join(" + ");
  const fecha = String(datos?.fecha ?? "");
  const hora = String(datos?.hora ?? "");
  if (nombre.length < 2 || nombre.length > 60 || /\d|https?:|www\./i.test(nombre))
    return NextResponse.json({ error: "Escribe tu nombre, sin números ni enlaces." }, { status: 400 });
  const digitosContacto = contacto.replace(/\D/g, "");
  const telefonoValido = contacto.startsWith("+53")
    ? /^\+53\d{8}$/.test(contacto.replace(/[\s-]/g, ""))
    : /^\+\d{8,15}$/.test(contacto.replace(/[\s-]/g, ""));
  if (!telefonoValido || digitosContacto.length > 15)
    return NextResponse.json(
      { error: "Escribe un número de contacto válido: en Cuba son 8 dígitos tras el +53." },
      { status: 400 });
  if (!tratamientos.length || tratamientos.some((t) => !TRATAMIENTOS.includes(t)))
    return NextResponse.json({ error: "Elige al menos un tratamiento." }, { status: 400 });
  const duracion = tratamientos.length;
  const cierre = await leerCierre(fecha);
  if (cierre <= 9)
    return NextResponse.json({ error: "Ese día no se atiende. Elige otro día." }, { status: 400 });
  if (Number(hora.slice(0, 2)) + duracion > cierre)
    return NextResponse.json(
      { error: `Esos ${duracion} tratamientos necesitan ${duracion} horas seguidas y ese día se trabaja hasta las ${cierre > 12 ? `${cierre - 12}:00 p. m.` : `${cierre}:00 m.`}` },
      { status: 400 });
  const ocupadas = await horasOcupadas(fecha);
  const inicio = HORAS.indexOf(hora);
  if (HORAS.slice(inicio, inicio + duracion).some((h) => ocupadas.includes(h)))
    return NextResponse.json({ error: "Alguna de esas horas ya está ocupada. Elige otra hora." }, { status: 409 });
  const problema = validarTurno(fecha, hora);
  if (problema) return NextResponse.json({ error: problema }, { status: 400 });
  // Freno a apartados en masa: un mismo número no bloquea la agenda entera.
  const digitos = contacto.replace(/\D/g, "");
  const activas = (await leerReservas()).filter((r) =>
    r.estado !== "cancelada" && r.fecha >= ahoraHabana().fecha &&
    r.contacto.replace(/\D/g, "") === digitos);
  if (activas.length >= 2)
    return NextResponse.json(
      { error: "Ya tienes dos turnos apartados. Confírmalos por WhatsApp antes de apartar otro." },
      { status: 409 });
  const reserva = {
    id: crypto.randomUUID(), nombre, contacto, tratamiento, fecha, hora,
    estado: "pendiente" as const, creada: new Date().toISOString(), duracion,
  };
  if (!(await crearReserva(reserva)))
    return NextResponse.json({ error: "Ese turno se acaba de ocupar. Elige otra hora." }, { status: 409 });
  await avisarDarianna(`Nueva reserva\n${nombre} · ${tratamiento}\n${fechaLegible(fecha, hora)}\nContacto ${contacto}\nPendiente de confirmación y de la seña.`, reserva.id);
  const { token, hash } = nuevoToken();
  await guardarToken(reserva.id, hash);
  return NextResponse.json({ ok: true, token, reserva: { fecha, hora, tratamiento } });
}
