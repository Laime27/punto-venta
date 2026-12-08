import { useMemo, useState } from "react"
import { useFieldArray, useForm, type Resolver } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"
import { z } from "zod"
import {
  aErroresPorCelda,
  aFilaFormulario,
  aFilaPayload,
  claveCelda,
  extraerErrorImportacion,
} from "@/lib/importacion"
import type {
  ConfiguracionImportacionType,
  ErrorFilaExcelType,
  FilaExcelType,
  FormularioImportacionType,
} from "@/types/ImportacionType"

interface ImportacionCorreccionProps {
  configuracion: ConfiguracionImportacionType
  filasExcel: FilaExcelType[]
  erroresIniciales: ErrorFilaExcelType[]
  onImportado: (mensaje: string) => void
}

export const useImportacionCorreccion = ({
  configuracion,
  filasExcel,
  erroresIniciales,
  onImportado,
}: ImportacionCorreccionProps) => {
  const { columnas, esquemaValores, plural } = configuracion
  const [soloConErrores, setSoloConErrores] = useState(true)
  const [erroresServidor, setErroresServidor] = useState(() => aErroresPorCelda(erroresIniciales))
  const [filasMarcadas, setFilasMarcadas] = useState(() => new Set(erroresIniciales.map((error) => error.fila)))

  const esquema = useMemo(
    () => z.object({ filas: z.array(z.object({ fila: z.number(), valores: esquemaValores })).min(1) }),
    [esquemaValores]
  )

  const form = useForm<FormularioImportacionType>({
    resolver: zodResolver(esquema) as Resolver<FormularioImportacionType>,
    defaultValues: { filas: filasExcel.map((fila) => aFilaFormulario(fila, columnas)) },
    mode: "onChange",
  })

  const { fields, remove } = useFieldArray({ control: form.control, name: "filas" })
  const erroresFormulario = form.formState.errors.filas

  const marcarFilas = (filas: number[]) => setFilasMarcadas((anteriores) => new Set([...anteriores, ...filas]))

  const limpiarErrorServidor = (fila: number, campo: string) =>
    setErroresServidor((anteriores) => {
      const clave = claveCelda(fila, campo)
      if (!(clave in anteriores)) return anteriores
      return Object.fromEntries(Object.entries(anteriores).filter(([celda]) => celda !== clave))
    })

  const registrarCelda = (indice: number, fila: number, campo: string) =>
    form.register(`filas.${indice}.valores.${campo}`, { onChange: () => limpiarErrorServidor(fila, campo) })

  const obtenerError = (indice: number, fila: number, campo: string): string | undefined =>
    erroresFormulario?.[indice]?.valores?.[campo]?.message ?? erroresServidor[claveCelda(fila, campo)]

  const filaTieneError = (indice: number, fila: number) =>
    columnas.some(({ campo }) => Boolean(obtenerError(indice, fila, campo)))

  const { mutate: importar, isPending: estaImportando } = useMutation({
    mutationFn: (valores: FormularioImportacionType) => configuracion.importarFilas(valores.filas.map(aFilaPayload)),
    onSuccess: (respuesta) => onImportado(respuesta.mensaje),
    onError: (error) => {
      const detalle = extraerErrorImportacion(error, `Error al importar ${plural}`)
      setErroresServidor(aErroresPorCelda(detalle.errores))
      marcarFilas(detalle.errores.map((errorFila) => errorFila.fila))
      setSoloConErrores(true)
      toast.error(detalle.mensaje)
    },
  })

  const enviar = form.handleSubmit((valores) => importar(valores), (errores) => {
    marcarFilas(form.getValues("filas").filter((_, indice) => Boolean(errores.filas?.[indice])).map(({ fila }) => fila))
    setSoloConErrores(true)
    toast.error("Corrige las celdas marcadas en rojo antes de importar.")
  })

  const filas = fields.map((campo, indice) => ({ campo, indice, tieneError: filaTieneError(indice, campo.fila) }))
  const filasVisibles = filas.filter(({ campo, tieneError }) => !soloConErrores || tieneError || filasMarcadas.has(campo.fila))

  return {
    estado: {
      filasVisibles,
      totalFilas: fields.length,
      totalFilasConError: filas.filter(({ tieneError }) => tieneError).length,
      soloConErrores,
      estaImportando,
    },
    funciones: { enviar, registrarCelda, obtenerError, eliminarFila: remove, setSoloConErrores },
  }
}
