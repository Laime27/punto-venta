import axios from "@/lib/axiosConfig";
import type { OpcionSelect } from "@/types/OpcionSelectType";
import type { RespuestaPaginada } from "@/types/PaginacionType";
import type { ProveedorType } from "../types/ProveedorType";
import type { FilaImportacionPayloadType, RespuestaImportacionType } from "@/types/ImportacionType";
import type { ProveedorFormData } from "../validations/ProveedorValidation";

const BASE = "/proveedor";

export const listarProveedor = async (page: number = 1, search?: string) => {
  const { data } = await axios.get<RespuestaPaginada<ProveedorType>>(BASE, { params: { page, search } });
  return data;
};

export const crearProveedor = async (data: ProveedorFormData) => {
  const res = await axios.post<ProveedorType>(BASE, data);
  return res.data;
};

export const actualizarProveedor = async (id: number, data: ProveedorFormData) => {
  const res = await axios.put<ProveedorType>(`${BASE}/${id}`, data);
  return res.data;
};

export const eliminarProveedor = async (id: number) => {
  const res = await axios.delete(`${BASE}/${id}`);
  return res.data;
};

export const obtenerProveedorId = async (id: number) => {
  const res = await axios.get<ProveedorType>(`${BASE}/${id}`);
  return res.data;
};

export const listarSelectProveedor = async (search: string = "") => {
  const { data } = await axios.get<OpcionSelect[]>(`${BASE}/listar-select`, { params: { search } });
  return data;
};

export const exportarProveedores = async () => {
  const { data } = await axios.get<Blob>(`${BASE}/exportar`, { responseType: "blob" });
  return data;
};

export const obtenerPlantillaProveedores = async () => {
  const { data } = await axios.get<Blob>(`${BASE}/plantilla`, { responseType: "blob" });
  return data;
};

export const importarProveedores = async (archivo: File) => {
  const formulario = new FormData();
  formulario.append("archivo_excel", archivo);
  const { data } = await axios.post<RespuestaImportacionType>(`${BASE}/importar`, formulario, { headers: { "Content-Type": "multipart/form-data" } });
  return data;
};

export const importarFilasProveedores = async (filas: FilaImportacionPayloadType[]) => {
  const { data } = await axios.post<RespuestaImportacionType>(`${BASE}/importar-filas`, { filas });
  return data;
};
