import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"
import { getErrorMessage } from "@/lib/errorHandler"
import { descargarArchivo } from "@/lib/utils"

interface ExportacionExcelConfig {
  exportar: () => Promise<Blob>
  nombreArchivo: string
}

export const useExportacionExcel = ({ exportar, nombreArchivo }: ExportacionExcelConfig) => {
  const { mutate, isPending } = useMutation({
    mutationFn: exportar,
    onSuccess: (archivo) => descargarArchivo(archivo, nombreArchivo),
    onError: (error) => toast.error(getErrorMessage(error, "No se pudo exportar el archivo")),
  })

  return { exportar: () => mutate(), exportando: isPending }
}
