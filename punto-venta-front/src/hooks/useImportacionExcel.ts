import { useRef, useState, type ChangeEvent, type DragEvent } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { getErrorMessage } from "@/lib/errorHandler"
import { descargarArchivo } from "@/lib/utils"
import { esArchivoExcel, extraerErrorImportacion } from "@/lib/importacion"
import type { ConfiguracionImportacionType, ErrorImportacionType } from "@/types/ImportacionType"

export const useImportacionExcel = (configuracion: ConfiguracionImportacionType) => {
  const queryClient = useQueryClient()
  const inputRef = useRef<HTMLInputElement>(null)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [archivo, setArchivo] = useState<File | null>(null)
  const [errorImportacion, setErrorImportacion] = useState<ErrorImportacionType | null>(null)

  const limpiarArchivo = () => {
    setArchivo(null)
    setErrorImportacion(null)
    if (inputRef.current) inputRef.current.value = ""
  }

  const cerrarModal = () => {
    limpiarArchivo()
    setModalAbierto(false)
  }

  const alImportar = (mensaje: string) => {
    toast.success(mensaje)
    configuracion.consultas.forEach((consulta) => queryClient.invalidateQueries({ queryKey: [consulta] }))
    cerrarModal()
  }

  const { mutate: importar, isPending: estaImportando } = useMutation({
    mutationFn: (seleccionado: File) => configuracion.importarArchivo(seleccionado),
    onMutate: () => setErrorImportacion(null),
    onSuccess: (respuesta) => alImportar(respuesta.mensaje),
    onError: (error) => {
      const detalle = extraerErrorImportacion(error, `Error al importar ${configuracion.plural}`)
      setErrorImportacion(detalle)
      toast.error(detalle.mensaje)
    },
  })

  const seleccionarArchivo = (seleccionado?: File) => {
    if (!seleccionado) return
    setErrorImportacion(null)
    if (esArchivoExcel(seleccionado)) setArchivo(seleccionado)
    else toast.error("Formato de archivo no válido. Solo se admiten Excel o CSV.")
  }

  const descargarPlantilla = async () => {
    try {
      await descargarArchivo(await configuracion.obtenerPlantilla(), configuracion.nombrePlantilla)
    } catch (error) {
      toast.error(getErrorMessage(error, "No se pudo descargar la plantilla"))
    }
  }

  return {
    configuracion,
    estado: { modalAbierto, archivo, estaImportando, errorImportacion },
    refs: { inputRef },
    funciones: {
      abrirModal: () => setModalAbierto(true),
      cerrarModal,
      alImportar,
      importar: () => archivo && importar(archivo),
      descargarPlantilla,
      removerArchivo: limpiarArchivo,
      manejarArrastrarSobre: (evento: DragEvent) => evento.preventDefault(),
      manejarSoltar: (evento: DragEvent) => {
        evento.preventDefault()
        seleccionarArchivo(evento.dataTransfer.files[0])
      },
      manejarCambioInput: (evento: ChangeEvent<HTMLInputElement>) => seleccionarArchivo(evento.target.files?.[0]),
    },
  }
}

export type ImportacionExcelType = ReturnType<typeof useImportacionExcel>
