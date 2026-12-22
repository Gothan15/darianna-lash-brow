// Aviso instantáneo a Darianna por Telegram: bot propio, sin depender de
// que la clienta escriba. Sin variables configuradas, no hace nada.
export async function avisarDarianna(texto: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return;
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text: texto }),
    });
  } catch { /* el aviso nunca tumba una reserva */ }
}
