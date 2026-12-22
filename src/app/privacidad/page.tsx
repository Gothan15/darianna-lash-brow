// Borrador de privacidad adaptado al negocio real: sin rastreo y con
// diálogo de reserva que guarda nombre y contacto. No es asesoría legal;
// Darianna debe revisarlo.

import type { Metadata } from "next";
import PaginaLegal from "@/components/PaginaLegal";
import { negocio } from "@/data/negocio";

export const metadata: Metadata = {
  title: "Privacidad · Darianna Lash & Brow",
  description:
    "Qué datos se usan al reservar en Darianna Lash & Brow: tu nombre, contacto, tratamiento, día y hora. La página no usa rastreo ni cookies.",
};

export default function Privacidad() {
  return (
    <PaginaLegal titulo="Privacidad">
      <p>
        Esta página muestra los servicios, precios y horario de{" "}
        {negocio.nombre} y permite apartar un turno. No pide cuentas y no
        usa cookies ni herramientas de rastreo o analítica. Por eso no
        verás ningún aviso de cookies.
      </p>

      <h2>Datos que compartes al reservar</h2>
      <p>
        Al apartar un turno en esta página se guardan tu nombre, tu número
        de contacto, el tratamiento, el día y la hora, para que Darianna
        pueda confirmar tu cita y organizar su agenda. Solo ella los ve, en
        su panel privado con clave; la página pública muestra únicamente
        qué horas están ocupadas, sin nombres ni números. Esos datos no se
        venden ni se ceden a terceros. Si además le escribes por WhatsApp
        al {negocio.whatsappVisible}, esa conversación queda en WhatsApp,
        bajo las condiciones de esa plataforma.
      </p>

      <h2>Fotos de clientas</h2>
      <p>
        Las fotos de trabajos de clientas solo se publican con su permiso.
        Si una clienta pide retirar una foto suya, se retira.
      </p>

      <h2>Contacto</h2>
      <p>
        Para cualquier duda sobre tus datos, escribe por WhatsApp al{" "}
        {negocio.whatsappVisible}. El negocio está en {negocio.direccion},{" "}
        {negocio.zona}, y atiende en este horario: {negocio.horario}
      </p>
    </PaginaLegal>
  );
}
