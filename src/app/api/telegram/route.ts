import { NextResponse } from "next/server";
import { guardarReservas, leerReservas } from "@/lib/reservas";

// Botones Confirmar/Rechazar del bot: Telegram llama aquí y el estado
// cambia en la base; la clienta lo ve en su barra al abrir la página.
export async function POST(req: Request) {
  const secreto = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (secreto && req.headers.get("x-telegram-bot-api-secret-token") !== secreto)
    return NextResponse.json({ ok: false }, { status: 401 });
  const datos = await req.json().catch(() => null);
  const cb = datos?.callback_query;
  if (!cb?.data) return NextResponse.json({ ok: true });
  const [accion, id] = String(cb.data).split(":");
  const reservas = await leerReservas();
  const r = reservas.find((x) => x.id === id);
  const token = process.env.TELEGRAM_BOT_TOKEN;
  let texto = "Esa reserva ya no está.";
  if (r && (accion === "confirmar" || accion === "rechazar")) {
    r.estado = accion === "confirmar" ? "confirmada" : "cancelada";
    await guardarReservas(reservas);
    texto = accion === "confirmar"
      ? `Confirmada: ${r.nombre}, ${r.fecha} ${r.hora}.`
      : `Rechazada: ${r.nombre}, ${r.fecha} ${r.hora}. La hora quedó libre.`;
  }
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
