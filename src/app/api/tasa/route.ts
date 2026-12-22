// Tasa del día para el diálogo de reserva: mismo dato que la lista de precios.
import { NextResponse } from "next/server";
import { tasaUsdHoy } from "@/lib/tasa";

export async function GET() {
  const tasa = await tasaUsdHoy();
  return NextResponse.json({ valor: tasa?.valor ?? null });
}
