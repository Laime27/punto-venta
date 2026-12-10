import axios from "@/lib/axiosConfig";
import type { RespuestaPaginada } from "@/types/PaginacionType";
import type {
  AbrirCajaPayload,
  Caja,
  CajaCierreResultado,
  CajaDetalleResponse,
  CajaResumen,
  MovimientoCaja,
  CajaEstadoActual,
  CerrarCajaPayload,
  FiltrosCaja,
  MovimientoCajaPayload,
} from "../types/CajaType";

const BASE = "/caja";

export const listarCajas = async (page = 1, filtros: FiltrosCaja) => {
  const { data } = await axios.get<RespuestaPaginada<Caja>>(BASE, {
    params: {
      page,
      estado: filtros.estado === "todos" ? undefined : filtros.estado,
      fecha_inicio: filtros.fecha_inicio || undefined,
      fecha_fin: filtros.fecha_fin || undefined,
    },
  });
  return data;
};

export const obtenerCajaId = async (id: number) => {
  const { data } = await axios.get<CajaDetalleResponse>(`${BASE}/${id}`);
  return data;
};

export const obtenerEstadoActualCaja = async () => {
  const { data } = await axios.get<CajaEstadoActual>(`${BASE}/estado-actual`);
  return data;
};

export const obtenerResumenCaja = async (id: number) => {
  const { data } = await axios.get<CajaResumen>(`${BASE}/${id}/resumen`);
  return data;
};

export const abrirCaja = async (payload: AbrirCajaPayload) => {
  const { data } = await axios.post<Caja>(`${BASE}/abrir`, payload);
  return data;
};

export const cerrarCaja = async (id: number, payload: CerrarCajaPayload) => {
  const { data } = await axios.post<CajaCierreResultado>(`${BASE}/${id}/cerrar`, payload);
  return data;
};

export const registrarMovimientoCaja = async (payload: MovimientoCajaPayload) => {
  const { data } = await axios.post<MovimientoCaja>(`${BASE}/movimientos`, payload);
  return data;
};
