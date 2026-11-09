import { RotateCcw } from "lucide-react";
import { FiltroPeriodo } from "@/components/FiltroPeriodo";
import { Button } from "@/components/ui/button";
import type { FiltrosKardexType } from "../types/KardexType";

interface Props {
  filtros: {
    valores: FiltrosKardexType;
    errorFechas: string | null;
    tieneFiltrosActivos: boolean;
    cambiarFiltros: (nuevos: Partial<FiltrosKardexType>) => void;
    limpiarFiltros: () => void;
  };
}

export function KardexFiltros({ filtros }: Props) {
  const { valores, errorFechas, tieneFiltrosActivos, cambiarFiltros, limpiarFiltros } = filtros;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-end gap-3">
        <FiltroPeriodo
          fechaInicio={valores.fecha_inicio}
          fechaFin={valores.fecha_fin}
          onCambiar={cambiarFiltros}
          conError={Boolean(errorFechas)}
        />
        {tieneFiltrosActivos && (
          <Button type="button" variant="outline" size="sm" onClick={limpiarFiltros} className="h-10 text-sm font-bold gap-1.5">
            <RotateCcw className="h-4 w-4" />
            Ver todo
          </Button>
        )}
      </div>
      {errorFechas && <p className="text-xs text-destructive">{errorFechas}</p>}
    </div>
  );
}
