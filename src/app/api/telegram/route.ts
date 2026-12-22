import { NextResponse } from "next/server";
import { ahoraHabana, guardarCierre, guardarReservas, leerHorariosEspeciales, leerReservas } from "@/lib/reservas";
import { fechaLegible } from "@/lib/telegram";

// El bot como panel en miniatura: listar reservas, confirmar, rechazar y
// poner horario de un día, solo desde el chat de Darianna.
async function responder(texto: string, botones?: { text: string; callback_data: string }[][]) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return;
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chat, text: texto, ...(botones ? { reply_markup: { inline_keyboard: botones } } : {}) }),
  }).catch(() => {});
}

export async function POST(req: Request) {
  const secreto = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (secreto && req.headers.get("x-telegram-bot-api-secret-token") !== secreto)
    return NextResponse.json({ ok: false }, { status: 401 });
  const datos = await req.json().catch(() => null);
  const chatDarianna = process.env.TELEGRAM_CHAT_ID;

  const cb = datos?.callback_query;
  if (cb?.data) {
    if (String(cb.message?.chat?.id) !== chatDarianna) return NextResponse.json({ ok: true });
    const [accion, id] = String(cb.data).split(":");
    const reservas = await leerReservas();
    const r = reservas.find((x) => x.id === id);
    let texto = "Esa reserva ya no está.";
    if (r && (accion === "confirmar" || accion === "rechazar")) {
      r.estado = accion === "confirmar" ? "confirmada" : "cancelada";
      await guardarReservas(reservas);
      texto = accion === "confirmar"
        ? `Confirmada: ${r.nombre}, ${fechaLegible(r.fecha, r.hora)}.`
        : `Rechazada: ${r.nombre}, ${fechaLegible(r.fecha, r.hora)}. La hora quedó libre.`;
    }
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (token) {
      await fetch(`https://api.telegram.org/bot${token}/answerCallbackQuery`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ callback_query_id: cb.id, text: texto }),
      }).catch(() => {});
      await fetch(`https://api.telegram.org/bot${token}/editMessageText`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: cb.message.chat.id, message_id: cb.message.message_id, text: `${cb.message.text}\n\n${texto}` }),
      }).catch(() => {});
    }
    return NextResponse.json({ ok: true });
  }

  const msg = datos?.message;
  if (!msg?.text || String(msg.chat?.id) !== chatDarianna) return NextResponse.json({ ok: true });
  const texto = String(msg.text).trim();
  const hoy = ahoraHabana().fecha;

  if (texto.startsWith("/reservas") || texto.startsWith("/hoy")) {
    const soloHoy = texto.startsWith("/hoy");
    const reservas = (await leerReservas())
      .filter((r) => r.estado !== "cancelada" && (soloHoy ? r.fecha === hoy : r.fecha >= hoy))
      .sort((a, b) => `${a.fecha}${a.hora}`.localeCompare(`${b.fecha}${b.hora}`))
      .slice(0, 20);
    if (!reservas.length) {
      await responder(soloHoy ? "Hoy no hay reservas." : "No hay reservas próximas.");
      return NextResponse.json({ ok: true });
    }
    for (const r of reservas) {
      await responder(
        `${r.nombre} · ${r.tratamiento}\n${fechaLegible(r.fecha, r.hora)}\nContacto ${r.contacto}\nEstado: ${r.estado === "confirmada" ? "confirmada" : "pendiente de confirmación"}`,
        r.estado === "confirmada"
          ? [[{ text: "Cancelar turno", callback_data: `rechazar:${r.id}` }]]
          : [[{ text: "Confirmar", callback_data: `confirmar:${r.id}` }, { text: "Rechazar", callback_data: `rechazar:${r.id}` }]],
      );
    }
    return NextResponse.json({ ok: true });
  }

  // /horario 2026-12-25 13  (hasta la 1 p. m.) · /horario 2026-12-25 cerrado · /horario lista
  if (texto.startsWith("/horario")) {
    const partes = texto.split(/\s+/);
    if (partes[1] === "lista" || !partes[1]) {
      const horarios = await leerHorariosEspeciales();
      await responder(horarios.length
        ? (horarios as { fecha: string; hora_fin: number }[]).map((h) =>
            `${h.fecha}: ${Number(h.hora_fin) <= 9 ? "cerrado" : `hasta las ${h.hora_fin}:00`}`).join("\n")
        : "Sin horarios especiales. Para poner uno: /horario 2026-12-25 13 o /horario 2026-12-25 cerrado");
      return NextResponse.json({ ok: true });
    }
    const fecha = partes[1];
    const fin = partes[2] === "cerrado" ? 9 : Number(partes[2]);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !Number.isInteger(fin) || fin < 9 || fin > 17) {
      await responder("Uso: /horario 2026-12-25 13  ·  /horario 2026-12-25 cerrado  ·  /horario lista");
      return NextResponse.json({ ok: true });
    }
    await guardarCierre(fecha, fin);
    await responder(fin <= 9 ? `${fecha}: cerrado.` : fin >= 17 ? `${fecha}: horario normal.` : `${fecha}: hasta las ${fin}:00.`);
    return NextResponse.json({ ok: true });
  }

  await responder("Comandos:\n/reservas — próximas reservas con botones\n/hoy — reservas de hoy\n/horario 2026-12-25 13 — ese día hasta la 1 p. m.\n/horario 2026-12-25 cerrado\n/horario lista");
  return NextResponse.json({ ok: true });
}
