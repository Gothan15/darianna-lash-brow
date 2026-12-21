// Reservas: turnos de una hora, lunes a sábado de 9:00 a 17:00.
// Almacén en archivo JSON para local; en producción hace falta una base
// de datos de verdad (el disco de Vercel no guarda nada entre visitas).

import { promises as fs } from "fs";
import path from "path";
import { neon } from "@neondatabase/serverless";

export type Reserva = {
  id: string;
  nombre: string;
  contacto: string;
  tratamiento: string;
  fecha: string; // AAAA-MM-DD
  hora: string; // HH:00
  estado: "pendiente" | "confirmada" | "cancelada";
  creada: string;
};

export const HORAS = ["09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00"];

const ruta =
  process.env.RESERVAS_PATH ??
  (process.env.NODE_ENV === "production"
    ? "/tmp/reservas-darianna.json"
    : path.join(process.cwd(), "data", "reservas.json"));

// En producción manda Neon (DATABASE_URL de Vercel). Sin esa variable,
// archivo local para probar en el sandbox sin tocar datos reales.
const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null;
let tablaLista = false;

async function asegurarTabla() {
  if (!sql || tablaLista) return;
  await sql`CREATE TABLE IF NOT EXISTS reservas (
    id TEXT PRIMARY KEY, nombre TEXT NOT NULL, contacto TEXT NOT NULL,
    tratamiento TEXT NOT NULL, fecha TEXT NOT NULL, hora TEXT NOT NULL,
    estado TEXT NOT NULL DEFAULT 'pendiente', creada TEXT NOT NULL)`;
  tablaLista = true;
}

export async function leerReservas(): Promise<Reserva[]> {
  if (sql) {
    await asegurarTabla();
    const filas = await sql`SELECT * FROM reservas ORDER BY fecha, hora`;
    return filas as Reserva[];
  }
  try {
    return JSON.parse(await fs.readFile(/*turbopackIgnore: true*/ ruta, "utf8")) as Reserva[];
  } catch {
    return [];
  }
}

export async function guardarReservas(reservas: Reserva[]) {
  if (sql) {
    await asegurarTabla();
    for (const r of reservas) {
      await sql`INSERT INTO reservas (id, nombre, contacto, tratamiento, fecha, hora, estado, creada)
        VALUES (${r.id}, ${r.nombre}, ${r.contacto}, ${r.tratamiento}, ${r.fecha}, ${r.hora}, ${r.estado}, ${r.creada})
        ON CONFLICT (id) DO UPDATE SET estado = EXCLUDED.estado`;
    }
    return;
  }
  await fs.mkdir(/*turbopackIgnore: true*/ path.dirname(ruta), { recursive: true });
  await fs.writeFile(/*turbopackIgnore: true*/ ruta, JSON.stringify(reservas, null, 2));
}

// Hoy y la hora actual en La Habana, no en el servidor.
export function ahoraHabana() {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Havana",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(new Date());
  const v = Object.fromEntries(partes.map((p) => [p.type, p.value]));
  return { fecha: `${v.year}-${v.month}-${v.day}`, hora: Number(v.hour) };
}

export function esDomingo(fecha: string) {
  return new Date(`${fecha}T12:00:00Z`).getUTCDay() === 0;
}

export async function horasOcupadas(fecha: string) {
  const reservas = await leerReservas();
  return reservas
    .filter((r) => r.fecha === fecha && r.estado !== "cancelada")
    .map((r) => r.hora);
}

export function validarTurno(fecha: string, hora: string): string | null {
  const hoy = ahoraHabana();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return "Elige una fecha.";
  if (!HORAS.includes(hora)) return "Elige una hora de la lista.";
  if (fecha < hoy.fecha) return "Esa fecha ya pasó.";
  if (esDomingo(fecha)) return "Los domingos no se atiende.";
  if (fecha === hoy.fecha && Number(hora.slice(0, 2)) <= hoy.hora)
    return "Esa hora ya pasó hoy.";
  return null;
}
