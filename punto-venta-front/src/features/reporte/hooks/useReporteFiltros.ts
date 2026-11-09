import { useState } from "react";
import { filtrosReporteSchema } from "../validations/ReporteValidation";
import { calcularRangoPeriodo } from "@/lib/periodos";
import type { FiltrosReporteType } from "../types/ReporteType";

const FILTROS_INICIALES: FiltrosReporteType = {
  ...calcularRangoPeriodo("mes"),
  user_id: null,
  categoria_id: null,
  producto_id: null,
  cliente_id: null,
  solo_stock_bajo: false,
};

export const useReporteFiltros = (alCambiar: () => void) => {
  const [filtros, setFiltros] = useState<FiltrosReporteType>(FILTROS_INICIALES);

  const validacion = filtrosReporteSchema.safeParse(filtros);
  const errorFechas = validacion.success ? null : validacion.error.issues[0]?.message ?? null;

  const cambiarFiltros = (nuevos: Partial<FiltrosReporteType>) => {
    setFiltros((prev) => ({ ...prev, ...nuevos }));
    alCambiar();
  };

  return {
    valores: filtros,
    errorFechas,
    cambiarFiltros,
  };
};
