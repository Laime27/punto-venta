import type { ProductoType } from "@/features/producto/types/ProductoType";
import type { UsuarioType } from "@/features/usuario/types/UsuarioType";

export interface TipoMovimientoType {
  id: number;
  nombre: string;
}

export interface DocumentoType {
  id: number;
  serie?: string;
  correlativo?: string;
}

export interface HistorialMovimientoType {
  id: number;
  operacion: string;
  cantidad: number;
  stock_anterior: number;
  stock_actual: number;
  observacion?: string | null;
  producto?: Pick<ProductoType, "id" | "nombre" | "codigo_barras">;
  user?: Pick<UsuarioType, "id" | "name">;
  tipo_movimiento?: TipoMovimientoType;
  documento?: DocumentoType;
  fecha_emision: string;
  nombre_documento: string;
}

export type FiltroOperacion = "todos" | "+" | "-";

export interface FiltrosHistorialType {
  per_page: number;
  search: string;
  tipo_movimiento_id: string;
  operacion: FiltroOperacion;
  fecha_inicio: string;
  fecha_fin: string;
}
