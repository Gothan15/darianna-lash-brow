import { NextResponse } from "next/server";
import { cancelarPorToken, reservaPorToken } from "@/lib/reservas";
import { avisarDarianna } from "@/lib/telegram";

// La clienta ve su cita con su token secreto, sin cuenta ni login.
export async function GET(req: Request) {
  const token = req.headers.get("x-token") ?? "";
  const r = await reservaPorToken(token);
  if (!r) return NextResponse.json({ error: "Sin reserva." }, { status: 404 });
  return NextResponse.json({ reserva: { tratamiento: r.tratamiento, fecha: r.fecha, hora: r.hora, estado: r.estado, duracion: r.duracion } });
}

export async function POST(req: Request) {
  const token = req.headers.get("x-token") ?? "";
  const antes = await reservaPorToken(token);
  const ok = await cancelarPorToken(token);
  if (ok && antes) await avisarDarianna(`Una clienta canceló su cita: ${antes.tratamiento}, ${antes.fecha} ${antes.hora}. La hora quedó libre.`);
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}
