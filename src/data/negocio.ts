// Datos del negocio en un solo sitio: si cambia un precio, el número o la
// dirección, se toca aquí y la página entera se actualiza sola.
// Servicios y precios verificados en la landing anterior el 2026-12-20.

export const negocio = {
  nombre: "Darianna Lash & Brow",
  // Número de WhatsApp con código de país (Cuba, +53), sin espacios ni signos:
  // es el formato que pide wa.me. El visible se guarda aparte para mostrarlo bonito.
  whatsappInternacional: "5363287239",
  whatsappVisible: "+53 63287239",
  direccion: "Compromiso 154 altos, entre Reforma y Guasabacoa",
  zona: "Luyanó, Diez de Octubre, La Habana",
  horario: "Lunes a sábado, 9:00 a. m. a 5:00 p. m.",
  horarioCorto: "Lun a sáb, 9:00 a. m. a 5:00 p. m.",
};

export type Servicio = {
  nombre: string;
  // Precio en USD tal como estaba publicado. Se paga en CUP al cambio del día.
  precioUsd: number;
  // Equivalente en CUP la noche del 2026-12-20 (970 CUP por USD).
  // Es solo una referencia para la clienta: el cobro va al cambio del día.
  cupReferencia: number;
  nota?: string;
};

// Pestañas primero: es lo que más se busca y lo que ancla el precio en portada.
export const serviciosPestanas: Servicio[] = [
  { nombre: "Pestañas de punto", precioUsd: 3, cupReferencia: 2910 },
  {
    nombre: "Retoque de pestañas",
    precioUsd: 2,
    cupReferencia: 1940,
    nota: "El precio puede variar según el estado de las pestañas.",
  },
  { nombre: "Retiro de pestañas", precioUsd: 0.5, cupReferencia: 490 },
  { nombre: "Desmaquillar", precioUsd: 0.6, cupReferencia: 580 },
];

export const serviciosCejas: Servicio[] = [
  { nombre: "Cejas 4K", precioUsd: 4, cupReferencia: 3880 },
  { nombre: "Laminado de cejas", precioUsd: 3, cupReferencia: 2910 },
  { nombre: "Depilación de cejas con cera", precioUsd: 0.9, cupReferencia: 870 },
  { nombre: "Tinte de cejas", precioUsd: 0.85, cupReferencia: 820 },
  { nombre: "Depilación de cejas con pinzas", precioUsd: 0.7, cupReferencia: 680 },
];

// Enlace de WhatsApp con el mensaje ya escrito. Si viene un servicio, el
// mensaje lo nombra: Darianna sabe de una vez qué quiere la clienta y el
// registro de citas puede contar qué servicio trae cada mensaje.
export function enlaceWhatsApp(servicio?: string): string {
  const texto = servicio
    ? `Hola Darianna, quiero reservar ${servicio}. ¿Qué días tienes disponibles?`
    : "Hola Darianna, quiero reservar una cita. ¿Qué días tienes disponibles?";
  return `https://wa.me/${negocio.whatsappInternacional}?text=${encodeURIComponent(texto)}`;
}

// Aviso tras apartar en la página: lleva nombre, tratamiento, día y hora,
// para que Darianna lo vea al momento en su WhatsApp sin abrir el panel.
export function listaNatural(partes: string[]): string {
  if (partes.length <= 1) return partes[0] ?? "";
  return `${partes.slice(0, -1).join(", ")} y ${partes[partes.length - 1]}`;
}

export function enlaceWhatsAppReserva(
  nombre: string, tratamientos: string[], fecha: string, hora: string,
): string {
  const dia = new Date(`${fecha}T12:00:00`).toLocaleDateString("es-CU", {
    weekday: "long", day: "numeric", month: "long",
  });
  const h = Number(hora.slice(0, 2));
  const horaLegible = `${h % 12 === 0 ? 12 : h % 12}:00 ${h < 12 ? "de la mañana" : "de la tarde"}`;
  const texto =
    `Hola Darianna, soy ${nombre}. Acabo de apartar en tu página ` +
    `${listaNatural(tratamientos.map((t) => t.toLowerCase()))} para el ${dia} ` +
    `a las ${horaLegible}. ¿Me confirmas el turno y me dices cómo te envío la seña?`;
  return `https://wa.me/${negocio.whatsappInternacional}?text=${encodeURIComponent(texto)}`;
}

// Formato de precio: enteros sin decimales (3 USD) y fracciones con dos (0.50 USD).
export function precioVisible(precioUsd: number): string {
  return Number.isInteger(precioUsd)
    ? `${precioUsd} USD`
    : `${precioUsd.toFixed(2)} USD`;
}

// Miles con espacio, como se escribe en Cuba: 2 910 CUP.
export function cupVisible(cup: number): string {
  return `${cup.toLocaleString("es-ES").replace(/\./g, " ")} CUP`;
}

// Testimonios reales, con nombre y permiso de la clienta. Mientras esta
// lista esté vacía, la sección de confianza no se renderiza: nada de
// prueba social inventada. Al llegar el primero, se escribe aquí tal
// cual lo dijo la clienta y la sección aparece sola.
export type Testimonio = {
  frase: string;
  nombre: string;
  servicio?: string;
};

export const testimonios: Testimonio[] = [];

// Pares antes/después de trabajos reales de Darianna, mismo encuadre en
// las dos fotos o el cruce salta. Sin par real no se renderiza nada:
// las fotos de stock no sirven para fingir un resultado.
export type AntesDespues = {
  antes: string;
  despues: string;
  alt: string;
  servicio: string;
};

export const antesDespues: AntesDespues[] = [];
