// Aviso instantáneo a Darianna por Telegram: bot propio, sin depender de
// que la clienta escriba. Sin variables configuradas, no hace nada.
const DIAS = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
const MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];

export function fechaLegible(fecha: string, hora: string) {
  const d = new Date(`${fecha}T12:00:00Z`);
  const h = Number(hora.slice(0, 2));
  return `${DIAS[d.getUTCDay()]} ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}, ${h % 12 === 0 ? 12 : h % 12}:00 ${h < 12 ? "a. m." : "p. m."}`;
}

export async function avisarDarianna(texto: string, reservaId?: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return;
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chat,
        text: texto,
        ...(reservaId ? { reply_markup: { inline_keyboard: [[
          { text: "Confirmar", callback_data: `confirmar:${reservaId}` },
          { text: "Rechazar", callback_data: `rechazar:${reservaId}` },
        ]] } } : {}),
      }),
    });
  } catch { /* el aviso nunca tumba una reserva */ }
}
