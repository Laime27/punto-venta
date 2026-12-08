import { FileType, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { ImportacionExcelType } from "@/hooks/useImportacionExcel"
import { ImportacionCorreccion } from "./ImportacionCorreccion"
import { ImportacionListaErrores } from "./ImportacionListaErrores"
import { ImportacionSelectorArchivo } from "./ImportacionSelectorArchivo"

interface ImportacionModalProps {
  importacion: ImportacionExcelType
}

export function ImportacionModal({ importacion }: ImportacionModalProps) {
  const {
    configuracion,
    estado: { modalAbierto, archivo, estaImportando, errorImportacion },
    funciones: { cerrarModal, alImportar, importar, removerArchivo },
  } = importacion

  const modoCorreccion = Boolean(errorImportacion?.filas.length)
  const ancho = errorImportacion?.errores.length ? "w-[98vw] max-w-none max-h-[95vh] overflow-y-auto" : "sm:max-w-md"

  return (
    <Dialog open={modalAbierto} onOpenChange={cerrarModal}>
      <DialogContent className={`transition-all duration-200 ${ancho}`}>
        <DialogHeader>
          <DialogTitle>Importar {configuracion.plural}</DialogTitle>
          <DialogDescription>
            {modoCorreccion
              ? "Corrige los datos marcados en rojo directamente en la tabla y vuelve a importar."
              : `Sube un archivo Excel o CSV con la información de los ${configuracion.plural}.`}
          </DialogDescription>
        </DialogHeader>

        {modoCorreccion && archivo ? (
          <div className="flex items-center gap-3 rounded-md border bg-muted/30 p-2.5">
            <FileType className="h-6 w-6 shrink-0 text-blue-500" />
            <p className="min-w-0 flex-1 truncate text-sm font-medium" title={archivo.name}>
              {archivo.name}
            </p>
            <Button variant="outline" size="sm" onClick={removerArchivo}>
              Cambiar archivo
            </Button>
          </div>
        ) : (
          <ImportacionSelectorArchivo importacion={importacion} />
        )}

        {errorImportacion && <ImportacionListaErrores error={errorImportacion} mostrarDetalle={!modoCorreccion} />}

        {modoCorreccion && errorImportacion ? (
          <ImportacionCorreccion
            configuracion={configuracion}
            filasExcel={errorImportacion.filas}
            erroresIniciales={errorImportacion.errores}
            onImportado={alImportar}
            onCancelar={cerrarModal}
          />
        ) : (
          <div className="mt-4 flex justify-end gap-2 border-t pt-4">
            <Button variant="outline" onClick={cerrarModal} disabled={estaImportando}>
              Cancelar
            </Button>
            <Button onClick={importar} disabled={!archivo || estaImportando} className="gap-2">
              {estaImportando && <Loader2 className="h-4 w-4 animate-spin" />}
              {estaImportando ? "Importando..." : "Importar"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
