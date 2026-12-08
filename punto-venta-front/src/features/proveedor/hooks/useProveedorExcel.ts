import { useExportacionExcel } from "@/hooks/useExportacionExcel"
import { useImportacionExcel } from "@/hooks/useImportacionExcel"
import { COLUMNAS_CONTACTO, crearEsquemaContacto } from "@/lib/importacionContacto"
import type { ConfiguracionImportacionType } from "@/types/ImportacionType"
import {
  exportarProveedores,
  importarProveedores,
  importarFilasProveedores,
  obtenerPlantillaProveedores,
} from "../services/ProveedorService"

const IMPORTACION_PROVEEDORES: ConfiguracionImportacionType = {
  singular: "proveedor",
  plural: "proveedores",
  columnas: COLUMNAS_CONTACTO,
  esquemaValores: crearEsquemaContacto("proveedor"),
  consultas: ["proveedores", "proveedores-select-search", "selectProveedores"],
  nombrePlantilla: "Plantilla_Proveedores.xlsx",
  importarArchivo: importarProveedores,
  importarFilas: importarFilasProveedores,
  obtenerPlantilla: obtenerPlantillaProveedores,
}

export const useProveedorExcel = () => ({
  importacion: useImportacionExcel(IMPORTACION_PROVEEDORES),
  exportacion: useExportacionExcel({ exportar: exportarProveedores, nombreArchivo: "Proveedores.xlsx" }),
})
