import axios from "@/lib/axiosConfig";
import type { FilaImportacionPayloadType, RespuestaImportacionType } from "@/types/ImportacionType";
import type { ClienteFormData } from "../validations/ClienteValidation";

const BASE = "/cliente";

export const listarCliente = async (page: number = 1, search?: string) => {
  const { data } = await axios.get(BASE, { params: { page, search } });
  return data;
};

export const crearCliente = async (data: ClienteFormData) => {
  const res = await axios.post(BASE, data);
  return res.data;
};

export const actualizarCliente = async (id: number, data: ClienteFormData) => {
  const res = await axios.put(`${BASE}/${id}`, data);
  return res.data;
};

export const eliminarCliente = async (id: number) => {
  const res = await axios.delete(`${BASE}/${id}`);
  return res.data;
};

export const obtenerClienteId = async (id: number) => {
  const res = await axios.get(`${BASE}/${id}`);
  return res.data;
};

export const listarSelectCliente = async (search: string = "") => {
  const { data } = await axios.get(`${BASE}/listar-select`, { params: { search } });
  return data;
};

export const exportarClientes = async (): Promise<Blob> => {
  const { data } = await axios.get<Blob>(`${BASE}/exportar`, { responseType: "blob" });
  return data;
};

export const obtenerPlantillaClientes = async (): Promise<Blob> => {
  const { data } = await axios.get<Blob>(`${BASE}/plantilla`, { responseType: "blob" });
  return data;
};

export const importarClientes = async (archivo: File): Promise<RespuestaImportacionType> => {
  const formulario = new FormData();
  formulario.append("archivo_excel", archivo);
  const { data } = await axios.post(`${BASE}/importar`, formulario, { headers: { "Content-Type": "multipart/form-data" } });
  return data;
};

export const importarFilasClientes = async (filas: FilaImportacionPayloadType[]): Promise<RespuestaImportacionType> => {
  const { data } = await axios.post(`${BASE}/importar-filas`, { filas });
  return data;
};
