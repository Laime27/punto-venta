import axios from "@/lib/axiosConfig"
import type { UnidadType } from "../types/UnidadType"

export const listarUnidades = async (): Promise<UnidadType[]> => {
  const { data } = await axios.get("/unidad")
  return data
}
