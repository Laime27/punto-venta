import { z } from "zod"
import { FORMATO_TELEFONO, MENSAJE_TELEFONO_INVALIDO } from "@/lib/constants"
import type { ColumnaImportacionType } from "@/types/ImportacionType"

export const COLUMNAS_CONTACTO: ColumnaImportacionType[] = [
  { campo: "nombre", etiqueta: "Nombre", ancho: "min-w-52" },
  { campo: "correo", etiqueta: "Correo", ancho: "min-w-52" },
  { campo: "telefono", etiqueta: "Teléfono", ancho: "min-w-36" },
  { campo: "direccion", etiqueta: "Dirección", ancho: "min-w-56" },
  { campo: "nota", etiqueta: "Nota", ancho: "min-w-48" },
]

const textoOpcional = (etiqueta: string) =>
  z.string().trim().max(255, `${etiqueta} no debe superar los 255 caracteres.`)

export const crearEsquemaContacto = (singular: string) =>
  z.object({
    nombre: z.string().trim().min(1, `El nombre del ${singular} es obligatorio.`).max(255, "El nombre no debe superar los 255 caracteres."),
    correo: textoOpcional("El correo").refine(
      (valor) => valor === "" || z.email().safeParse(valor).success,
      "El correo no tiene un formato válido."
    ),
    telefono: z.string().trim().refine((valor) => valor === "" || FORMATO_TELEFONO.test(valor), MENSAJE_TELEFONO_INVALIDO),
    direccion: textoOpcional("La dirección"),
    nota: textoOpcional("La nota"),
  })
