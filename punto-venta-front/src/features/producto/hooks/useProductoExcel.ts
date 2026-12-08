import { useExportacionExcel } from "@/hooks/useExportacionExcel"
import { useImportacionExcel } from "@/hooks/useImportacionExcel"
import type { ConfiguracionImportacionType } from "@/types/ImportacionType"
import { valoresImportacionProductoSchema } from "../validations/ProductoImportValidation"
import {
  exportarProductos,
  importarFilasProductos,
  importarProductos,
  obtenerPlantillaProductos,
} from "../services/ProductoService"

const IMPORTACION_PRODUCTOS: ConfiguracionImportacionType = {
  singular: "producto",
  plural: "productos",
  columnas: [
    { campo: "nombre", etiqueta: "Nombre", ancho: "min-w-48" },
    { campo: "descripcion", etiqueta: "Descripción", ancho: "min-w-44" },
    { campo: "precio_compra", etiqueta: "P. compra", ancho: "min-w-24" },
    { campo: "precio_venta", etiqueta: "P. venta", ancho: "min-w-24" },
    { campo: "precio_mayoreo", etiqueta: "P. mayoreo", ancho: "min-w-24" },
    { campo: "stock", etiqueta: "Stock", ancho: "min-w-20" },
    { campo: "stock_minimo", etiqueta: "Stock mín.", ancho: "min-w-20" },
    { campo: "codigo_barras", etiqueta: "Código barras", ancho: "min-w-36" },
    { campo: "categoria", etiqueta: "Categoría", ancho: "min-w-32" },
    { campo: "unidad", etiqueta: "Unidad", ancho: "min-w-28" },
    { campo: "disponible_venta", etiqueta: "Disponible", ancho: "min-w-20" },
  ],
  esquemaValores: valoresImportacionProductoSchema,
  consultas: ["productos"],
  nombrePlantilla: "Plantilla_Productos.xlsx",
  importarArchivo: importarProductos,
  importarFilas: importarFilasProductos,
  obtenerPlantilla: obtenerPlantillaProductos,
}

export const useProductoExcel = () => ({
  importacion: useImportacionExcel(IMPORTACION_PRODUCTOS),
  exportacion: useExportacionExcel({ exportar: exportarProductos, nombreArchivo: "Productos.xlsx" }),
})
