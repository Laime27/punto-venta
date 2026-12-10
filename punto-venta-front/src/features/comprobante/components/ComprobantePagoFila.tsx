import { CalendarDays, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn, formatearFecha, formatearHora, formatearMoneda } from "@/lib/utils";
import { useVerificarSesion } from "@/features/auth/hooks/useVerificarSesion";
import { useMonedaHook } from "@/features/empresa/hooks/useMonedaHook";
import type { ComprobantePagoType } from "../types/ComprobanteType";

const ETIQUETA_TIPO = {
  venta: { texto: "Al vender", clase: "bg-sky-500/10 text-sky-700 border-sky-500/30 dark:text-sky-300" },
  abono: { texto: "Abono", clase: "bg-emerald-500/10 text-emerald-700 border-emerald-500/30 dark:text-emerald-300" },
};

interface Props {
  pago: ComprobantePagoType;
}

export function ComprobantePagoFila({ pago }: Props) {
  const { simbolo } = useMonedaHook();
  const zonaHoraria = useVerificarSesion().sesion?.empresa?.timezone;
  const etiqueta = ETIQUETA_TIPO[pago.tipo] ?? ETIQUETA_TIPO.venta;

  return (
    <div className="space-y-1.5 py-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="truncate text-sm font-semibold">{pago.metodo_pago?.nombre || "Método de pago"}</span>
          <Badge variant="outline" className={cn("font-semibold text-[11px]", etiqueta.clase)}>
            {etiqueta.texto}
          </Badge>
        </div>
        <span className="whitespace-nowrap text-base font-bold tabular-nums">
          {simbolo} {formatearMoneda(pago.monto)}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="h-4 w-4" />
          {formatearFecha(pago.created_at, zonaHoraria)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-4 w-4" />
          {formatearHora(pago.created_at, zonaHoraria)}
        </span>
      </div>
    </div>
  );
}
