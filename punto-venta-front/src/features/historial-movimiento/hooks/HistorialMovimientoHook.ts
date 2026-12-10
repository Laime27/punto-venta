import { useQuery } from "@tanstack/react-query";
import { useFiltros } from "@/hooks/useFiltros";
import { useListadoPaginado } from "@/hooks/useListadoPaginado";
import { listarHistorial, listarTiposMovimiento } from "../services/HistorialMovimientoService";
import { rangoFechasHistorialSchema } from "../validations/HistorialMovimientoValidation";
import type { FiltrosHistorialType } from "../types/HistorialMovimientoType";

const FILTROS_INICIALES: FiltrosHistorialType = {
  per_page: 10,
  search: "",
  tipo_movimiento_id: "todos",
  operacion: "todos",
  fecha_inicio: "",
  fecha_fin: "",
};

export const useHistorialMovimientoHook = () => {
  const filtros = useFiltros(FILTROS_INICIALES);

  const validacionFechas = rangoFechasHistorialSchema.safeParse(filtros.valores);
  const errorFechas = validacionFechas.success ? null : validacionFechas.error.issues[0]?.message ?? null;

  const listado = useListadoPaginado({
    clave: "historial-movimiento",
    filtros: filtros.consulta,
    consultar: listarHistorial,
    habilitado: !errorFechas,
  });

  const { data: tipos = [] } = useQuery({
    queryKey: ["tipos-movimiento"],
    queryFn: listarTiposMovimiento,
    staleTime: Infinity,
  });

  return {
    datos: { historial: listado.items, isLoading: listado.isLoading, total: listado.total },
    pagination: listado.pagination,
    filtros: { ...filtros, tipos, errorFechas },
  };
};
