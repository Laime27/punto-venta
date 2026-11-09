import axios from "@/lib/axiosConfig";
import type { RespaldoDescargadoType } from "../types/RespaldoType";

const NOMBRE_POR_DEFECTO = "respaldo";

export const descargarRespaldo = async (): Promise<RespaldoDescargadoType> => {
  const { data, headers } = await axios.get<Blob>("/respaldo/descargar", { responseType: "blob" });
  const nombre = /filename="?([^";]+)"?/.exec(String(headers["content-disposition"] ?? ""))?.[1];

  return { archivo: data, nombre: nombre ?? NOMBRE_POR_DEFECTO };
};
