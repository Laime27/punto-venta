import { AlertCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { pluralizar } from "@/lib/importacion"
import type { ErrorImportacionType } from "@/types/ImportacionType"

interface ImportacionListaErroresProps {
  error: ErrorImportacionType
  mostrarDetalle: boolean
}

export function ImportacionListaErrores({ error, mostrarDetalle }: ImportacionListaErroresProps) {
  const conDetalle = mostrarDetalle && error.errores.length > 0

  return (
    <div className="animate-in fade-in-50 space-y-2.5 rounded-lg border border-destructive/30 bg-destructive/5 p-3.5 text-sm">
      <div className="flex items-start gap-2.5 text-destructive">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
        <div className="flex-1 text-xs sm:text-sm">
          <p className="font-semibold leading-snug">{error.mensaje}</p>
          {conDetalle && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              Se encontraron {pluralizar(error.errores.length, "error", "errores")} de validación:
            </p>
          )}
        </div>
      </div>

      {conDetalle && (
        <div className="max-h-52 space-y-2 overflow-y-auto rounded-md border border-destructive/20 bg-background/90 p-2 pr-1 text-xs">
          {error.errores.map((errorFila) => (
            <div
              key={`${errorFila.fila}-${errorFila.campo}`}
              className="flex flex-col gap-1 rounded border border-border/50 bg-muted/40 p-2 text-foreground"
            >
              <div className="flex items-center gap-2">
                <Badge variant="destructive" className="h-5 px-1.5 font-mono text-[10px]">
                  Fila {errorFila.fila}
                </Badge>
                <span className="text-xs font-medium text-destructive">Campo: {errorFila.campo}</span>
              </div>
              <ul className="list-inside list-disc space-y-0.5 pl-1 text-muted-foreground">
                {errorFila.errores.map((mensaje) => (
                  <li key={mensaje} className="text-xs">
                    {mensaje}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
