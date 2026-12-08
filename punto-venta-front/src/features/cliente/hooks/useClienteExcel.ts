import { useExportacionExcel } from "@/hooks/useExportacionExcel"
import { useImportacionExcel } from "@/hooks/useImportacionExcel"
import { COLUMNAS_CONTACTO, crearEsquemaContacto } from "@/lib/importacionContacto"
import type { ConfiguracionImportacionType } from "@/types/ImportacionType"
import {
  exportarClientes,
  importarClientes,
  importarFilasClientes,
  obtenerPlantillaClientes,
} from "../services/ClienteService"

const IMPORTACION_CLIENTES: ConfiguracionImportacionType = {
  singular: "cliente",
  plural: "clientes",
  columnas: COLUMNAS_CONTACTO,
  esquemaValores: crearEsquemaContacto("cliente"),
  consultas: ["clientes", "selectClientes"],
  nombrePlantilla: "Plantilla_Clientes.xlsx",
  importarArchivo: importarClientes,
  importarFilas: importarFilasClientes,
  obtenerPlantilla: obtenerPlantillaClientes,
}

export const useClienteExcel = () => ({
  importacion: useImportacionExcel(IMPORTACION_CLIENTES),
  exportacion: useExportacionExcel({ exportar: exportarClientes, nombreArchivo: "Clientes.xlsx" }),
})
