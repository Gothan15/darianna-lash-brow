"use client";

// Componente de teléfono de shadcn/ui (bloque phone-input) sobre
// react-phone-number-input, con Cuba por defecto: el +53 sale solo.
import PhoneInputBase from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { cn } from "@/lib/utils";

// Sin espacios dentro del número: solo el del prefijo (+53 52798383).
function CampoTelefono(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const valor = typeof props.value === "string"
    ? props.value.replace(/^(\+\d+)\s(.*)$/, (_m, prefijo, resto) => `${prefijo} ${resto.replace(/\s/g, "")}`)
    : props.value;
  return <input {...props} value={valor} />;
}

export function PhoneInput({
  value,
  onChange,
  id,
  className,
}: {
  value: string;
  onChange: (valor: string) => void;
  id?: string;
  className?: string;
}) {
  return (
    <PhoneInputBase
      id={id}
      international
      countryCallingCodeEditable={false}
      limitMaxLength
      inputComponent={CampoTelefono}
      defaultCountry="CU"
      value={value || undefined}
      onChange={(v) => onChange(v ?? "")}
      placeholder="5xxxxxxx"
      className={cn(
        "flex h-12 w-full items-center gap-2 rounded-full border border-input bg-white px-4 text-base shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 [&_.PhoneInputInput]:min-w-0 [&_.PhoneInputInput]:flex-1 [&_.PhoneInputInput]:bg-transparent [&_.PhoneInputInput]:outline-none",
        className,
      )}
    />
  );
}
