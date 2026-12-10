import axios from "@/lib/axiosConfig";
import type { OpcionSelect } from "@/types/OpcionSelectType";
import type { RespuestaPaginada } from "@/types/PaginacionType";
import type { CategoriaType } from "../types/CategoriaType";

const BASE = "/categoria";

export const listarCategoria = async (page = 1, search?: string) => {
  const { data } = await axios.get<RespuestaPaginada<CategoriaType>>(BASE, { params: { page, search } });
  return data;
};

export const crearCategoria = async (nombre: string) => {
  const { data } = await axios.post<CategoriaType>(BASE, { nombre });
  return data;
};

export const obtenerCategoriaId = async (id: number) => {
  const { data } = await axios.get<CategoriaType>(`${BASE}/${id}`);
  return data;
};

export const actualizarCategoria = async (id: number, nombre: string) => {
  const { data } = await axios.put<CategoriaType>(`${BASE}/${id}`, { nombre });
  return data;
};

export const eliminarCategoria = async (id: number) => {
  await axios.delete(`${BASE}/${id}`);
};

export const listarSelectCategoria = async (search: string = "") => {
  const { data } = await axios.get<OpcionSelect[]>(`${BASE}/listar-select`, { params: { search } });
  return data;
};
