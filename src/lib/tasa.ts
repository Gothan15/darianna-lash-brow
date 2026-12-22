// Tasa USD del día desde la API Tasas de elTOQUE v2, con la clave de
// Gothan en el servidor (ELTOQUE_API_KEY). Si la API no responde, la
// página usa la referencia guardada y lo dice, nunca inventa una tasa.

export type TasaDia = { valor: number; fecha: string } | null;

export async function tasaUsdHoy(): Promise<TasaDia> {
  const clave = process.env.ELTOQUE_API_KEY;
  if (!clave) return null;
  try {
    const r = await fetch("https://tasas.eltoque.com/v2/tasas", {
      headers: { Authorization: `Bearer ${clave}` },
      next: { revalidate: 3600 },
    });
    if (!r.ok) return null;
    const datos = await r.json();
    const usd = datos.tasas?.find((t: { moneda: string }) => t.moneda === "USD");
    if (!usd?.valor) return null;
    return { valor: usd.valor, fecha: datos.fecha };
  } catch {
    return null;
  }
}
