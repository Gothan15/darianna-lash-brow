import type { Metadata } from "next";
import { Archivo, Bodoni_Moda } from "next/font/google";
import "./globals.css";
import DialogoReserva from "@/components/DialogoReserva";
import TuCita from "@/components/TuCita";
import { cn } from "@/lib/utils";



// Bodoni Moda en titulares: es la tipografía de la identidad elegida.
// Archivo en el texto corrido, legible en precios y pasos sin robar protagonismo.
const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bodoni",
  display: "swap",
});

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  // Dirección real de producción: resuelve la vista previa al compartir.
  metadataBase: new URL("https://darianna-lash-brow.vercel.app"),
  title: "Darianna Lash & Brow: pestañas y cejas en Luyanó",
  description:
    "Pestañas de punto 3 USD y cejas 4K 4 USD en Luyanó. Reserva tu hora en la página, lun a sáb 9:00 a. m. a 5:00 p. m. Pago en CUP al cambio del día.",
  // Vista previa al compartir por WhatsApp o Instagram: sin esto, el enlace
  // sale pelado. La foto es la provisional de portada; al poner trabajos
  // reales de Darianna, cambiar también esta ruta.
  openGraph: {
    title: "Darianna Lash & Brow: pestañas y cejas en Luyanó",
    description:
      "Pestañas de punto 3 USD y cejas 4K 4 USD. Reserva tu hora en la página, lunes a sábado de 9:00 a. m. a 5:00 p. m.",
    type: "website",
    url: "https://darianna-lash-brow.vercel.app",
    locale: "es_CU",
    images: [
      {
        url: "/images/compartir-1200x630.jpg",
        width: 1200,
        height: 630,
        alt: "Primer plano de una ceja trabajada con pinzas",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Darianna Lash & Brow: pestañas y cejas en Luyanó",
    description:
      "Pestañas de punto 3 USD y cejas 4K 4 USD en Luyanó. Reserva tu hora en la página.",
    images: ["/images/compartir-1200x630.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${bodoni.variable} ${archivo.variable}`}>
      <body className="antialiased"><TuCita />{children}<DialogoReserva />
      </body>
    </html>
  );
}
