import { useFiltros } from "@/hooks/useFiltros";
import { useListadoPaginado } from "@/hooks/useListadoPaginado";
import { listarAjustesInventario } from "../../services/AjusteInventarioService";
import { TIPOS_AJUSTE } from "../../validations/AjusteInventarioValidation";
import type { FiltrosAjusteInventario } from "../../types/AjusteInventarioType";

const FILTROS_INICIALES: FiltrosAjusteInventario = {
  tipo_movimiento_id: "todos",
  fecha_inicio: "",
  fecha_fin: "",
  search: "",
};

export const useAjusteInventarioListar = () => {
  const filtros = useFiltros(FILTROS_INICIALES);

  const listado = useListadoPaginado({
    clave: "ajustesInventario",
    filtros: filtros.consulta,
    consultar: listarAjustesInventario,
  });

  return {
    data: { ajustes: listado.items, total: listado.total, isLoading: listado.isLoading },
    pagination: listado.pagination,
    filtros: { ...filtros, tipos: TIPOS_AJUSTE },
  };
};
