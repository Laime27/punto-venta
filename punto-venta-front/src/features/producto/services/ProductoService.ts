import axios from "@/lib/axiosConfig";
import type { FiltrosProductosType, ProductoListadoType, ProductoType } from "../types/ProductoType";
import type { ProductoBuscadoType } from "@/features/pos/types/PosType";
import type { FilaImportacionPayloadType, RespuestaImportacionType } from "@/types/ImportacionType";

const BASE = "/producto";
const MULTIPART_CONFIG = { headers: { "Content-Type": "multipart/form-data" } };

export const obtenerPlantillaProductos = async () => {
  const { data } = await axios.get<Blob>(`${BASE}/plantilla`, { responseType: "blob" });
  return data;
};

export const listarProductos = async (pagina = 1, filtros: FiltrosProductosType = {}) => {
  const { data } = await axios.get<ProductoListadoType>(BASE, { params: { page: pagina, ...filtros } });
  return data;
};

export const listarSelectProductos = async (search?: string) => {
  const { data } = await axios.get<ProductoBuscadoType[]>(`${BASE}/listar-select`, { params: { search } });
  return data;
};

export const generarCodigoBarras = async () => {
  const { data } = await axios.get<{ codigo_barras: string }>(`${BASE}/generar-codigo`);
  return data;
};

export const obtenerProducto = async (id: number) => {
  const { data } = await axios.get<ProductoType>(`${BASE}/${id}`);
  return data;
};

export const crearProducto = async (formData: FormData) => {
  const { data } = await axios.post<ProductoType>(BASE, formData, MULTIPART_CONFIG);
  return data;
};

export const actualizarProducto = async (id: number, formData: FormData) => {
  const { data } = await axios.post<ProductoType>(`${BASE}/${id}?_method=PUT`, formData, MULTIPART_CONFIG);
  return data;
};

export const eliminarProducto = async (id: number) => {
  await axios.delete(`${BASE}/${id}`);
};

export const exportarProductos = async () => {
  const { data } = await axios.get<Blob>(`${BASE}/exportar`, { responseType: "blob" });
  return data;
};

export const importarProductos = async (archivo: File) => {
  const formulario = new FormData();
  formulario.append("archivo_excel", archivo);
  const { data } = await axios.post<RespuestaImportacionType>(`${BASE}/importar`, formulario, MULTIPART_CONFIG);
  return data;
};

export const importarFilasProductos = async (filas: FilaImportacionPayloadType[]) => {
  const { data } = await axios.post<RespuestaImportacionType>(`${BASE}/importar-filas`, { filas });
  return data;
};
