import { cn } from "@/lib/utils";
import { useMonedaHook } from "@/features/empresa/hooks/useMonedaHook";

interface Props {
  className?: string;
}

// Reemplaza a íconos como DollarSign: muestra el símbolo de la moneda configurada en la empresa (S/, $, €...)
export function IconoMoneda({ className }: Props) {
  const { simbolo } = useMonedaHook();

  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex h-4 min-w-4 shrink-0 items-center justify-center text-[0.8rem] font-black leading-none", className)}
    >
      {simbolo}
    </span>
  );
}
