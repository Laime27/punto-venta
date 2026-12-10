import axios from "@/lib/axiosConfig";
import type { RespuestaPaginada } from "@/types/PaginacionType";
import type { MetodoPagoType } from "../types/MetodopagoType";

const BASE = "/metodo-pago";

export interface MetodoPagoPayload {
  nombre: string;
  tipo: string;
}

export const listarMetodoPago = async (page = 1) => {
  const { data } = await axios.get<RespuestaPaginada<MetodoPagoType>>(BASE, { params: { page } });
  return data;
};

export const listarMetodoPagoTodos = async () => {
  const { data } = await axios.get<MetodoPagoType[]>(`${BASE}/listar-todos`);
  return data;
};

export const crearMetodoPago = async (payload: MetodoPagoPayload) => {
  const { data } = await axios.post<MetodoPagoType>(BASE, payload);
  return data;
};

export const obtenerMetodoPagoId = async (id: number) => {
  const { data } = await axios.get<MetodoPagoType>(`${BASE}/${id}`);
  return data;
};

export const actualizarMetodoPago = async (id: number, payload: MetodoPagoPayload) => {
  const { data } = await axios.put<MetodoPagoType>(`${BASE}/${id}`, payload);
  return data;
};

export const cambiarEstadoMetodoPago = async (id: number) => {
  const { data } = await axios.patch<{ mensaje: string; activo: boolean }>(`${BASE}/${id}/estado`);
  return data;
};
