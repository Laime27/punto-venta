import axios from "@/lib/axiosConfig";
import type {
  AjusteInventarioCreatePayload,
  AjusteInventarioType,
  FiltrosAjusteInventario,
} from "../types/AjusteInventarioType";
import type { RespuestaPaginada } from "@/types/PaginacionType";

const BASE = "/ajuste-inventario";

export const listarAjustesInventario = async (page = 1, filtros: FiltrosAjusteInventario) => {
  const { data } = await axios.get<RespuestaPaginada<AjusteInventarioType>>(BASE, {
    params: {
      page,
      tipo_movimiento_id: filtros.tipo_movimiento_id === "todos" ? undefined : filtros.tipo_movimiento_id,
      fecha_inicio: filtros.fecha_inicio || undefined,
      fecha_fin: filtros.fecha_fin || undefined,
      search: filtros.search || undefined,
    },
  });
  return data;
};

export const obtenerAjusteInventario = async (id: number) => {
  const { data } = await axios.get<AjusteInventarioType>(`${BASE}/${id}`);
  return data;
};

export const crearAjusteInventario = async (payload: AjusteInventarioCreatePayload) => {
  const { data } = await axios.post<AjusteInventarioType>(BASE, payload);
  return data;
};
