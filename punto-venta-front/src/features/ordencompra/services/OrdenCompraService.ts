import axios from "@/lib/axiosConfig";
import type { RespuestaPaginada } from "@/types/PaginacionType";
import type { OrdenCompraCreatePayload, OrdenCompraRecibirPayload, OrdenCompraType } from "../types/OrdenCompraType";

const BASE = "/orden-compra";

export const listarOrdenesCompra = async (page = 1) => {
  const { data } = await axios.get<RespuestaPaginada<OrdenCompraType>>(BASE, { params: { page } });
  return data;
};

export const obtenerOrdenCompraId = async (id: number) => {
  const { data } = await axios.get<OrdenCompraType>(`${BASE}/${id}`);
  return data;
};

export const crearOrdenCompra = async (payload: OrdenCompraCreatePayload) => {
  const { data } = await axios.post<OrdenCompraType>(BASE, payload);
  return data;
};

export const recibirOrdenCompra = async (id: number, payload: OrdenCompraRecibirPayload) => {
  const { data } = await axios.post<OrdenCompraType>(`${BASE}/${id}/recibir`, payload);
  return data;
};

export const anularOrdenCompra = async (id: number) => {
  const { data } = await axios.post<OrdenCompraType>(`${BASE}/${id}/anular`);
  return data;
};

export const actualizarOrdenCompra = async (id: number, payload: OrdenCompraCreatePayload) => {
  const { data } = await axios.put<OrdenCompraType>(`${BASE}/${id}`, payload);
  return data;
};
