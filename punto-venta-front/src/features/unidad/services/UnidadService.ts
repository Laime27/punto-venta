import axios from "@/lib/axiosConfig"
import type { UnidadType } from "../types/UnidadType"

export const listarUnidades = async () => {
  const { data } = await axios.get<UnidadType[]>("/unidad")
  return data
}
