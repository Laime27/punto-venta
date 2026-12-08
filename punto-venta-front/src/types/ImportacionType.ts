import type { ZodType } from "zod"

export type ValorCeldaExcelType = string | number | boolean | null

export type FilaExcelType = { fila: number } & Record<string, ValorCeldaExcelType | undefined>

export interface FilaImportacionFormType {
  fila: number
  valores: Record<string, string>
}

export type FilaImportacionPayloadType = { fila: number } & Record<string, string | number | null>

export interface FormularioImportacionType {
  filas: FilaImportacionFormType[]
}

export interface ErrorFilaExcelType {
  fila: number
  campo: string
  errores: string[]
}

export interface ErrorImportacionType {
  mensaje: string
  errores: ErrorFilaExcelType[]
  filas: FilaExcelType[]
}

export interface RespuestaImportacionType {
  mensaje: string
}

export interface ColumnaImportacionType {
  campo: string
  etiqueta: string
  ancho: string
}

export interface ConfiguracionImportacionType {
  singular: string
  plural: string
  columnas: ColumnaImportacionType[]
  esquemaValores: ZodType<Record<string, string>>
  consultas: string[]
  nombrePlantilla: string
  importarArchivo: (archivo: File) => Promise<RespuestaImportacionType>
  importarFilas: (filas: FilaImportacionPayloadType[]) => Promise<RespuestaImportacionType>
  obtenerPlantilla: () => Promise<Blob>
}
