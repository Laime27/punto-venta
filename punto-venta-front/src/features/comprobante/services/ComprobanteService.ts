import axios from "@/lib/axiosConfig";
import type {
  FiltrosComprobanteType,
  ComprobanteType,
  AnularComprobantePayload,
  AbonarCreditoPayload,
  ComprobanteListadoResponse,
} from "../types/ComprobanteType";

const BASE = "/comprobante";

export const listarComprobantes = async (
  pagina = 1,
  filtros: FiltrosComprobanteType = {}
) => {
  const { data } = await axios.get<ComprobanteListadoResponse>(BASE, {
    params: {
      page: pagina,
      ...filtros,
      estado: filtros.estado === "todos" ? undefined : filtros.estado,
      forma_pago: filtros.forma_pago === "todos" ? undefined : filtros.forma_pago,
    },
  });
  return data;
};

export const obtenerComprobante = async (id: number) => {
  const { data } = await axios.get<ComprobanteType>(`${BASE}/${id}`);
  return data;
};

export const anularComprobante = async (
  id: number,
  payload: AnularComprobantePayload
) => {
  const { data } = await axios.post<ComprobanteType>(`${BASE}/${id}/anular`, payload);
  return data;
};

export const abonarCredito = async (
  creditoId: number,
  payload: AbonarCreditoPayload
) => {
  await axios.post(`${BASE}/credito/${creditoId}/abonar`, payload);
};

export const obtenerTicketComprobante = async (id: number) => {
  const { data } = await axios.get<Blob>(`${BASE}/${id}/ticket`, { responseType: "blob" });
  return data;
};
