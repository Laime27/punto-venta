import axios from "@/lib/axiosConfig";
import type { GrupoPermisosType, RolDetalleType, RolListadoType, RolPayload, RolSelectType } from "../types/RolType";

const BASE = "/rol";

export const listarRoles = async () => {
  const { data } = await axios.get<RolListadoType[]>(BASE);
  return data;
};

export const listarRolesSelect = async () => {
  const { data } = await axios.get<RolSelectType[]>(`${BASE}/listar-select`);
  return data;
};

export const listarGruposPermisos = async () => {
  const { data } = await axios.get<GrupoPermisosType[]>(`${BASE}/permisos`);
  return data;
};

export const obtenerRol = async (id: number) => {
  const { data } = await axios.get<RolDetalleType>(`${BASE}/${id}`);
  return data;
};

export const crearRol = async (payload: RolPayload) => {
  const { data } = await axios.post<RolDetalleType>(BASE, payload);
  return data;
};

export const actualizarRol = async (id: number, payload: RolPayload) => {
  const { data } = await axios.put<RolDetalleType>(`${BASE}/${id}`, payload);
  return data;
};

export const eliminarRol = async (id: number) => {
  await axios.delete(`${BASE}/${id}`);
};
