import type { RespuestaPaginada } from "@/types/PaginacionType";

import { type CategoriaType } from "@/features/categoria/types/CategoriaType";
import { type UnidadType } from "@/features/unidad/types/UnidadType";
import { type ProveedorType } from "@/features/proveedor/types/ProveedorType";

export interface ProductoType {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio_compra?: number;
  precio_venta: number;
  precio_mayoreo: number;
  stock: number;
  stock_minimo: number;
  codigo_barras: string | null;
  imagen: string | null;
  disponible_venta: boolean;
  categoria_id: number | null;
  unidad_id: number | null;
  categoria: CategoriaType | null;
  unidad: UnidadType | null;
  proveedores: ProveedorType[];
}

export interface StatsType {
  total_costo: string | null;
  total_venta: string | null;
  utilidad_proyectada: string | null;
}

export interface ProductoListadoType {
  productos: RespuestaPaginada<ProductoType>;
  stats: StatsType;
}

export interface FiltrosProductosType {
  categoria_id?: number | null;
  disponibilidad?: 1 | 0;
  stock?: "todos" | "stock_bajo" | "stock_normal" ;
  search?: string;
}
