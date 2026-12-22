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
  duracion?: number; // horas seguidas, un tratamiento por hora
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
  await sql`ALTER TABLE reservas ADD COLUMN IF NOT EXISTS duracion INT NOT NULL DEFAULT 1`;
  await sql`ALTER TABLE reservas ADD COLUMN IF NOT EXISTS token_hash TEXT`;
  // Un turno activo por día y hora, garantizado por la base: dos clientas
  // a la vez no pueden apartar el mismo turno aunque lleguen juntas. Si ya
  // hubiera duplicados viejos, el índice no se crea y la página sigue viva.
  try {
    await sql`CREATE UNIQUE INDEX IF NOT EXISTS reservas_turno_activo
      ON reservas (fecha, hora) WHERE estado <> 'cancelada'`;
  } catch { /* duplicados previos: se resuelven en el panel */ }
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

// Crea una reserva de una vez. Devuelve false si el turno ya estaba
// ocupado, también cuando dos peticiones llegan al mismo tiempo.
export async function crearReserva(reserva: Reserva): Promise<boolean> {
  if (sql) {
    await asegurarTabla();
    try {
      await sql`INSERT INTO reservas (id, nombre, contacto, tratamiento, fecha, hora, estado, creada, duracion)
        VALUES (${reserva.id}, ${reserva.nombre}, ${reserva.contacto}, ${reserva.tratamiento},
          ${reserva.fecha}, ${reserva.hora}, ${reserva.estado}, ${reserva.creada}, ${reserva.duracion ?? 1})`;
      return true;
    } catch (e) {
      if (/duplicate|unique/i.test(String(e))) return false;
      throw e;
    }
  }
  const reservas = await leerReservas();
  if (reservas.some((r) => r.fecha === reserva.fecha && r.hora === reserva.hora && r.estado !== "cancelada"))
    return false;
  reservas.push(reserva);
  await guardarReservas(reservas);
  return true;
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

// Horas que ya no se pueden apartar por reloj, separadas de las ocupadas
// para que el diálogo las nombre como lo que son: «ya pasó», no «ocupada».
export function horasPasadas(fecha: string) {
  const hoy = ahoraHabana();
  if (fecha < hoy.fecha) return [...HORAS];
  if (fecha > hoy.fecha) return [];
  return HORAS.filter((h) => Number(h.slice(0, 2)) <= hoy.hora);
}

export async function horasOcupadas(fecha: string) {
  const reservas = await leerReservas();
  const ocupadas: string[] = [];
  for (const r of reservas) {
    if (r.fecha !== fecha || r.estado === "cancelada") continue;
    const inicio = HORAS.indexOf(r.hora);
    for (let i = 0; i < (r.duracion ?? 1); i++)
      if (HORAS[inicio + i]) ocupadas.push(HORAS[inicio + i]);
  }
  return ocupadas;
}

export function validarTurno(fecha: string, hora: string): string | null {
  const hoy = ahoraHabana();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return "Elige una fecha.";
  if (!HORAS.includes(hora)) return "Elige una hora de la lista.";
  if (fecha < hoy.fecha) return "Esa fecha ya pasó.";
  const limite = new Date(`${hoy.fecha}T12:00:00Z`);
  limite.setUTCDate(limite.getUTCDate() + 60);
  if (fecha > limite.toISOString().slice(0, 10))
    return "Solo se aparta con hasta 60 días de adelanto.";
  if (esDomingo(fecha)) return "Los domingos no se atiende.";
  if (fecha === hoy.fecha && Number(hora.slice(0, 2)) <= hoy.hora)
    return "Esa hora ya pasó hoy.";
  return null;
}

// Horario especial por día: Darianna elige desde su panel hasta qué hora
// trabaja una fecha concreta (feriados incluidos). hora_fin 17 es lo normal,
// 9 significa cerrado ese día. Sin fila, horario normal.
export async function leerCierre(fecha: string): Promise<number> {
  if (!sql) return 17;
  await asegurarTabla();
  await sql`CREATE TABLE IF NOT EXISTS horarios_dia (fecha TEXT PRIMARY KEY, hora_fin INT NOT NULL)`;
  const filas = await sql`SELECT hora_fin FROM horarios_dia WHERE fecha = ${fecha}`;
  return filas.length ? Number(filas[0].hora_fin) : 17;
}

export async function guardarCierre(fecha: string, horaFin: number) {
  if (!sql) return;
  await asegurarTabla();
  await sql`CREATE TABLE IF NOT EXISTS horarios_dia (fecha TEXT PRIMARY KEY, hora_fin INT NOT NULL)`;
  if (horaFin >= 17) {
    await sql`DELETE FROM horarios_dia WHERE fecha = ${fecha}`;
  } else {
    await sql`INSERT INTO horarios_dia (fecha, hora_fin) VALUES (${fecha}, ${horaFin})
      ON CONFLICT (fecha) DO UPDATE SET hora_fin = EXCLUDED.hora_fin`;
  }
}

export async function leerHorariosEspeciales() {
  if (!sql) return [];
  await asegurarTabla();
  await sql`CREATE TABLE IF NOT EXISTS horarios_dia (fecha TEXT PRIMARY KEY, hora_fin INT NOT NULL)`;
  return await sql`SELECT fecha, hora_fin FROM horarios_dia WHERE fecha >= ${ahoraHabana().fecha} ORDER BY fecha`;
}

// Token de la clienta: llave aleatoria, en la base solo su hash.
import { createHash, randomBytes } from "crypto";
export function nuevoToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: createHash("sha256").update(token).digest("hex") };
}
export async function guardarToken(id: string, hash: string) {
  if (!sql) return;
  await asegurarTabla();
  await sql`UPDATE reservas SET token_hash = ${hash} WHERE id = ${id}`;
}
export async function reservaPorToken(token: string) {
  if (!sql || !token || token.length < 20) return null;
  await asegurarTabla();
  const hash = createHash("sha256").update(token).digest("hex");
  const filas = await sql`SELECT id, tratamiento, fecha, hora, estado, duracion FROM reservas WHERE token_hash = ${hash}`;
  return filas.length ? filas[0] : null;
}
export async function cancelarPorToken(token: string) {
  const r = await reservaPorToken(token);
  if (!r || r.estado === "cancelada") return false;
  await sql!`UPDATE reservas SET estado = 'cancelada' WHERE id = ${r.id}`;
  return true;
}
