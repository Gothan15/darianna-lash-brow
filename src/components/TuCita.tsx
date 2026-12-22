"use client";
// Cabecera con la cita de la clienta: token guardado en su navegador,
// sin cuenta. Si Darianna cancela, aquí lo ve al abrir la página.
import { useEffect, useState } from "react";
import { CalendarClock, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type Cita = { tratamiento: string; fecha: string; hora: string; estado: string };
const DIAS = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
const MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];

export default function TuCita() {
  const [cita, setCita] = useState<Cita | null>(null);
  const [confirmando, setConfirmando] = useState(false);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    // Enlace mágico de recuperación: el token viaja en el fragmento #,
    // se guarda y se limpia de la barra para que no quede a la vista.
    const m = window.location.hash.match(/cita=([A-Za-z0-9_-]+)/);
    if (m) {
      localStorage.setItem("darianna-token", m[1]);
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    let estadoPrevio = "";
    const consultar = () => {
      const token = localStorage.getItem("darianna-token");
      if (!token) return;
      fetch("/api/mi-reserva", { headers: { "x-token": token }, cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!d?.reserva) return;
          if (estadoPrevio && d.reserva.estado !== estadoPrevio) {
            const texto = d.reserva.estado === "confirmada"
              ? "Tu cita quedó confirmada."
              : d.reserva.estado === "cancelada"
                ? "Tu cita fue cancelada. Escríbele a Darianna para apartar otra hora."
                : "";
            if (texto) {
              setAviso(texto);
              if ("Notification" in window && Notification.permission === "granted")
                new Notification("Darianna Lash & Brow", { body: texto });
            }
          }
          estadoPrevio = d.reserva.estado;
          setCita(d.reserva);
        })
        .catch(() => {});
    };
    consultar();
    const id = setInterval(consultar, 20000);
    window.addEventListener("cita-apartada", consultar);
    return () => { clearInterval(id); window.removeEventListener("cita-apartada", consultar); };
  }, []);

  if (!cita) return null;
  const d = new Date(`${cita.fecha}T12:00:00`);
  const h = Number(cita.hora.slice(0, 2));
  const cuando = `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}, ${h % 12 === 0 ? 12 : h % 12}:00 ${h < 12 ? "a. m." : "p. m."}`;

  async function cancelar() {
    const token = localStorage.getItem("darianna-token") ?? "";
    const r = await fetch("/api/mi-reserva", { method: "POST", headers: { "x-token": token } });
    if (r.ok) setCita({ ...cita!, estado: "cancelada" });
    setConfirmando(false);
  }

  return (<>
    {aviso && (
      <div role="alert" className="fixed inset-x-4 top-16 z-50 mx-auto max-w-md rounded-[10px] bg-morado px-5 py-4 text-center font-semibold text-white shadow-[0_24px_60px_-16px_rgba(109,40,168,0.7)]">
        {aviso}
        <button onClick={() => setAviso("")} className="ml-3 underline underline-offset-4">Entendido</button>
      </div>
    )}
    <div className="fixed inset-x-0 top-0 z-40 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-tinta px-4 py-2 text-center text-sm text-white">
      <span className="flex items-center gap-2">
        <CalendarClock className="size-4 text-morado-claro" aria-hidden="true" />
        {cita.estado === "cancelada"
          ? <>Tu cita del {cuando} fue <strong>cancelada</strong>. Escríbele a Darianna para apartar otra hora.</>
          : <>Tu cita: <strong>{cuando}</strong> · {cita.estado === "confirmada" ? "confirmada" : "pendiente de confirmación"}</>}
      </span>
      {cita.estado !== "cancelada" && (confirmando ? (
        <span className="flex items-center gap-2">
          ¿Cancelar tu cita?
          <Button size="sm" variant="destructive" onClick={cancelar} className="h-7 rounded-[8px]">Sí, cancelar</Button>
          <Button size="sm" variant="ghost" onClick={() => setConfirmando(false)} className="h-7 rounded-[8px] text-white hover:bg-white/10 hover:text-white">No</Button>
        </span>
      ) : (
        <button onClick={() => setConfirmando(true)} className="flex items-center gap-1 font-medium text-morado-claro underline underline-offset-4">
          <X className="size-3.5" aria-hidden="true" /> Cancelar
        </button>
      ))}
      {"Notification" in window && Notification.permission === "default" && cita.estado !== "cancelada" && (
        <button onClick={() => Notification.requestPermission()} className="font-medium text-morado-claro underline underline-offset-4">
          Avisarme si cambia
        </button>
      )}
    </div>
  </>);
}
