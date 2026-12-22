// Borrador de términos adaptado al negocio real. No es asesoría legal.
// OJO antes de publicar: Darianna debe confirmar su política de cancelación
// y devolución de la seña; aquí no se inventa ningún plazo, se remite a
// acordarlo por WhatsApp.

import type { Metadata } from "next";
import PaginaLegal from "@/components/PaginaLegal";
import { negocio } from "@/data/negocio";

export const metadata: Metadata = {
  title: "Términos de reserva · Darianna Lash & Brow",
  description:
    "Cómo se reserva en Darianna Lash & Brow: apartas tu turno en la página, se confirma con la seña de la mitad y se paga en CUP al cambio del día.",
};

export default function Terminos() {
  return (
    <PaginaLegal titulo="Términos de reserva">
      <p>
        {negocio.nombre} atiende con cita previa, en {negocio.direccion},{" "}
        {negocio.zona}. Horario: {negocio.horario} Cada servicio dura
        alrededor de una hora.
      </p>

      <h2>Cómo se aparta la cita</h2>
      <p>
        El turno se aparta en esta página eligiendo tratamiento, día y
        hora libre, o pidiéndolo por WhatsApp al {negocio.whatsappVisible}.
        Queda confirmado cuando Darianna te lo confirma y se paga una seña
        de la mitad del precio del servicio. La otra mitad se paga el día
        de la cita.
      </p>

      <h2>Precios y pago</h2>
      <p>
        Los precios se muestran en USD como referencia y se pagan en CUP al
        cambio del día. El equivalente en CUP que muestra la página es
        orientativo; el monto final se confirma por WhatsApp al reservar.
      </p>

      <h2>Cambios y cancelaciones</h2>
      <p>
        Si necesitas cambiar o cancelar tu cita, avísalo por WhatsApp lo
        antes que puedas. Qué pasa con la seña en cada caso se acuerda
        directamente por WhatsApp al momento de reservar.
      </p>

      <h2>El día de la cita</h2>
      <p>
        Llega a la hora acordada. Si llegas muy tarde, puede que haya que
        mover la cita para no afectar a la siguiente clienta; se conversa por
        WhatsApp en el momento.
      </p>
    </PaginaLegal>
  );
}
