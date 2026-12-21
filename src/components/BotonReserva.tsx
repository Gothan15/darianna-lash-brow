"use client";

// Botón que abre el diálogo de reserva con el tratamiento ya elegido.

import { abrirReserva } from "@/components/DialogoReserva";

export default function BotonReserva({
  tratamiento, children, className,
}: {
  tratamiento?: string; children: React.ReactNode; className?: string;
}) {
  return (
    <button type="button" onClick={() => abrirReserva(tratamiento)} className={className}>
      {children}
    </button>
  );
}
