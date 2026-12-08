import { isAxiosError } from "axios"
import { getErrorMessage } from "@/lib/errorHandler"
import type {
  ColumnaImportacionType,
  ErrorFilaExcelType,
  ErrorImportacionType,
  FilaExcelType,
  FilaImportacionFormType,
  FilaImportacionPayloadType,
  ValorCeldaExcelType,
} from "@/types/ImportacionType"

export const FORMATOS_EXCEL = [".xlsx", ".xls", ".csv"]

export const esArchivoExcel = (archivo: File) =>
  FORMATOS_EXCEL.some((extension) => archivo.name.toLowerCase().endsWith(extension))

export const pluralizar = (cantidad: number, singular: string, plural: string) =>
  `${cantidad} ${cantidad === 1 ? singular : plural}`

export function extraerErrorImportacion(error: unknown, mensajePorDefecto: string): ErrorImportacionType {
  const datos = isAxiosError(error) ? error.response?.data : null

  return {
    mensaje: datos?.mensaje ?? getErrorMessage(error, mensajePorDefecto),
    errores: Array.isArray(datos?.errores) ? datos.errores : [],
    filas: Array.isArray(datos?.filas) ? datos.filas : [],
  }
}

const aTexto = (valor: ValorCeldaExcelType | undefined): string => {
  if (valor === null || valor === undefined) return ""
  if (typeof valor === "boolean") return valor ? "1" : "0"
  return String(valor)
}

export const aFilaFormulario = (fila: FilaExcelType, columnas: ColumnaImportacionType[]): FilaImportacionFormType => ({
  fila: fila.fila,
  valores: Object.fromEntries(columnas.map(({ campo }) => [campo, aTexto(fila[campo])])),
})

export const aFilaPayload = ({ fila, valores }: FilaImportacionFormType): FilaImportacionPayloadType => ({
  ...Object.fromEntries(
    Object.entries(valores).map(([campo, valor]) => [campo, valor.trim() === "" ? null : valor.trim()])
  ),
  fila,
})

export const claveCelda = (fila: number, campo: string) => `${fila}.${campo}`

export const aErroresPorCelda = (errores: ErrorFilaExcelType[]): Record<string, string> =>
  Object.fromEntries(errores.map((error) => [claveCelda(error.fila, error.campo), error.errores[0]]))
