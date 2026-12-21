// Borrador de privacidad adaptado al negocio real: página informativa sin
// rastreo y reserva por WhatsApp. No es asesoría legal; Darianna debe
// revisarlo antes de publicar.

import type { Metadata } from "next";
import PaginaLegal from "@/components/PaginaLegal";
import { negocio } from "@/data/negocio";

export const metadata: Metadata = {
  title: "Privacidad · Darianna Lash & Brow",
  description:
    "Qué datos se usan al reservar en Darianna Lash & Brow: solo los que compartes por WhatsApp. La página no usa rastreo ni cookies.",
};

export default function Privacidad() {
  return (
    <PaginaLegal titulo="Privacidad">
      <p>
        Esta página es informativa: muestra los servicios, precios y horario
        de {negocio.nombre}. No tiene formularios, no pide cuentas y no usa
        cookies ni herramientas de rastreo o analítica. Por eso no verás
        ningún aviso de cookies.
      </p>

      <h2>Datos que compartes al reservar</h2>
      <p>
        La reserva se hace por WhatsApp, al {negocio.whatsappVisible}. Los
        datos que compartas en esa conversación (tu nombre, el servicio que
        quieres y el día que prefieres) se usan solo para acordar y atender
        tu cita. Esa conversación queda en WhatsApp, bajo las condiciones de
        esa plataforma, y no se vende ni se cede a terceros.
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
