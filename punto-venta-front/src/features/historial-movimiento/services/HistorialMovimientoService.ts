import axios from "@/lib/axiosConfig";
import type {
  FiltrosHistorialType,
  HistorialMovimientoType,
  TipoMovimientoType,
} from "../types/HistorialMovimientoType";
import type { RespuestaPaginada } from "@/types/PaginacionType";

const BASE = "/historial-movimiento";

export const listarHistorial = async (pagina: number, filtros: FiltrosHistorialType) => {
  const { data } = await axios.get<RespuestaPaginada<HistorialMovimientoType>>(BASE, {
    params: {
      page: pagina,
      per_page: filtros.per_page,
      search: filtros.search || undefined,
      tipo_movimiento_id: filtros.tipo_movimiento_id === "todos" ? undefined : filtros.tipo_movimiento_id,
      operacion: filtros.operacion === "todos" ? undefined : filtros.operacion,
      fecha_inicio: filtros.fecha_inicio || undefined,
      fecha_fin: filtros.fecha_fin || undefined,
    },
  });
  return data;
};

export const listarTiposMovimiento = async () => {
  const { data } = await axios.get<TipoMovimientoType[]>(`${BASE}/tipos`);
  return data;
};
