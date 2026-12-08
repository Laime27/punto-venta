import { Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatearMoneda } from "@/lib/utils";
import { useMonedaHook } from "@/features/empresa/hooks/useMonedaHook";
import type { ColumnaExtraAjuste } from "../../types/AjusteInventarioType";

const ENCABEZADOS: Record<ColumnaExtraAjuste, { titulo: string; ayuda: string }> = {
  diferencia: {
    titulo: "Diferencia",
    ayuda: "Lo contado menos el stock actual. Positivo: sobran unidades. Negativo: faltan unidades.",
  },
  valor_perdido: {
    titulo: "Valor perdido",
    ayuda: "Unidades que salen × precio de compra del producto.",
  },
};

export function AjusteColumnaExtraEncabezado({ columna }: { columna: ColumnaExtraAjuste }) {
  const { titulo, ayuda } = ENCABEZADOS[columna];

  return (
    <span className="inline-flex items-center justify-center gap-1">
      {titulo}
      <Tooltip>
        <TooltipTrigger asChild>
          <Info className="h-3.5 w-3.5 cursor-help" />
        </TooltipTrigger>
        <TooltipContent className="max-w-56 normal-case font-normal">{ayuda}</TooltipContent>
      </Tooltip>
    </span>
  );
}

interface ValorProps {
  columna: ColumnaExtraAjuste;
  diferencia: number;
  costoUnitario: number;
}

export function AjusteColumnaExtraValor({ columna, diferencia, costoUnitario }: ValorProps) {
  const { simbolo } = useMonedaHook();

  if (columna === "valor_perdido") {
    const valor = diferencia < 0 ? Math.abs(diferencia) * costoUnitario : 0;
    return (
      <span className={valor > 0 ? "text-red-600" : "text-muted-foreground"}>
        {simbolo} {formatearMoneda(valor)}
      </span>
    );
  }

  const color = diferencia > 0 ? "text-emerald-600" : diferencia < 0 ? "text-red-600" : "text-muted-foreground";
  const etiqueta = diferencia > 0 ? "sobran" : diferencia < 0 ? "faltan" : "sin cambio";

  return (
    <span className={`inline-flex flex-col items-center leading-tight ${color}`}>
      <span>{diferencia > 0 ? "+" : ""}{Number(diferencia.toFixed(2))}</span>
      <span className="text-[11px] font-normal">{etiqueta}</span>
    </span>
  );
}
