"use client";

// Componente de teléfono de shadcn/ui (bloque phone-input) sobre
// react-phone-number-input, con Cuba por defecto: el +53 sale solo.
import PhoneInputBase from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { cn } from "@/lib/utils";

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
      defaultCountry="CU"
      value={value || undefined}
      onChange={(v) => onChange(v ?? "")}
      placeholder="63 28 72 39"
      className={cn(
        "flex h-12 w-full items-center gap-2 rounded-full border border-input bg-white px-4 text-base shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 [&_.PhoneInputInput]:min-w-0 [&_.PhoneInputInput]:flex-1 [&_.PhoneInputInput]:bg-transparent [&_.PhoneInputInput]:outline-none",
        className,
      )}
    />
  );
}
