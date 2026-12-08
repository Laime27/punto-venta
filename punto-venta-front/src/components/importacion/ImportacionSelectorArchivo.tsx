import { Download, FileType, UploadCloud, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FORMATOS_EXCEL } from "@/lib/importacion"
import type { ImportacionExcelType } from "@/hooks/useImportacionExcel"

interface ImportacionSelectorArchivoProps {
  importacion: ImportacionExcelType
}

export function ImportacionSelectorArchivo({ importacion }: ImportacionSelectorArchivoProps) {
  const {
    estado: { archivo, estaImportando },
    refs: { inputRef },
    funciones: { manejarArrastrarSobre, manejarSoltar, manejarCambioInput, removerArchivo, descargarPlantilla },
  } = importacion

  return (
    <>
      <div
        className={`mt-4 flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors ${
          archivo
            ? "cursor-default border-primary/50 bg-primary/5"
            : "cursor-pointer border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50"
        }`}
        onDragOver={manejarArrastrarSobre}
        onDrop={manejarSoltar}
        onClick={() => !archivo && inputRef.current?.click()}
      >
        <input type="file" ref={inputRef} onChange={manejarCambioInput} accept={FORMATOS_EXCEL.join(",")} className="hidden" />

        {archivo ? (
          <div className="flex w-full items-center gap-3 rounded-md border bg-background p-3 shadow-sm">
            <FileType className="h-8 w-8 shrink-0 text-blue-500" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium" title={archivo.name}>
                {archivo.name}
              </p>
              <p className="text-xs text-muted-foreground">{(archivo.size / 1024).toFixed(1)} KB</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
              onClick={(evento) => {
                evento.stopPropagation()
                removerArchivo()
              }}
              disabled={estaImportando}
              title="Quitar archivo"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <>
            <UploadCloud className="mb-4 h-10 w-10 text-muted-foreground" />
            <p className="text-center text-sm font-medium">Haz clic o arrastra un archivo aquí</p>
            <p className="mt-2 text-xs text-muted-foreground">Soporta {FORMATOS_EXCEL.join(", ")}</p>
          </>
        )}
      </div>

      <button
        type="button"
        onClick={descargarPlantilla}
        className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:text-primary/80 hover:underline"
      >
        <Download className="h-4 w-4" />
        Descargar plantilla de ejemplo
      </button>
    </>
  )
}
