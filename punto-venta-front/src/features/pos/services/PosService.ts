import axios from "@/lib/axiosConfig";
import type { CotizacionParaVentaType } from "../types/PosType";
import type { ComprobanteType } from "@/features/comprobante/types/ComprobanteType";

export const registrarVenta = async (data: any) => {
  const { data: comprobante } = await axios.post<ComprobanteType>("/comprobante/registrar-venta", data);
  return comprobante;
};

export const obtenerCotizacionParaVenta = async (id: number) => {
  const { data } = await axios.get<CotizacionParaVentaType>(`/cotizacion/${id}/para-venta`);
  return data;
};
