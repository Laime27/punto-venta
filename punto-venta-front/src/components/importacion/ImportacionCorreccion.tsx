import { CheckCircle2, Loader2, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useImportacionCorreccion } from "@/hooks/useImportacionCorreccion"
import { pluralizar } from "@/lib/importacion"
import type { ConfiguracionImportacionType, ErrorFilaExcelType, FilaExcelType } from "@/types/ImportacionType"
import { ImportacionCeldaEditable } from "./ImportacionCeldaEditable"

interface ImportacionCorreccionProps {
  configuracion: ConfiguracionImportacionType
  filasExcel: FilaExcelType[]
  erroresIniciales: ErrorFilaExcelType[]
  onImportado: (mensaje: string) => void
  onCancelar: () => void
}

export function ImportacionCorreccion({ configuracion, filasExcel, erroresIniciales, onImportado, onCancelar }: ImportacionCorreccionProps) {
  const { columnas, singular, plural } = configuracion
  const {
    estado: { filasVisibles, totalFilas, totalFilasConError, soloConErrores, estaImportando },
    funciones: { enviar, registrarCelda, obtenerError, eliminarFila, setSoloConErrores },
  } = useImportacionCorreccion({ configuracion, filasExcel, erroresIniciales, onImportado })

  return (
    <div className="flex min-h-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          {pluralizar(totalFilas, singular, plural)} en el archivo
          {totalFilasConError > 0 && (
            <span className="font-medium text-destructive">
              {" · "}
              {pluralizar(totalFilasConError, "fila con errores", "filas con errores")}
            </span>
          )}
        </p>
        <div className="flex items-center gap-2">
          <Switch id="solo-errores" checked={soloConErrores} onCheckedChange={setSoloConErrores} />
          <Label htmlFor="solo-errores" className="cursor-pointer text-xs">
            Solo filas con errores
          </Label>
        </div>
      </div>

      <div className="max-h-[50vh] overflow-auto rounded-md border">
        <table className="w-full caption-bottom text-sm">
          <TableHeader className="sticky top-0 z-10 bg-background">
            <TableRow>
              <TableHead className="w-16 text-xs">Fila</TableHead>
              {columnas.map((columna) => (
                <TableHead key={columna.campo} className={`${columna.ancho} text-xs`}>
                  {columna.etiqueta}
                </TableHead>
              ))}
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filasVisibles.map(({ campo, indice, tieneError }) => (
              <TableRow key={campo.id} className={tieneError ? "bg-destructive/5" : undefined}>
                <TableCell className="py-2 align-top">
                  <Badge variant={tieneError ? "destructive" : "secondary"} className="h-5 px-1.5 font-mono text-[10px]">
                    {campo.fila}
                  </Badge>
                </TableCell>
                {columnas.map((columna) => (
                  <TableCell key={columna.campo} className="p-1.5 align-top">
                    <ImportacionCeldaEditable
                      registro={registrarCelda(indice, campo.fila, columna.campo)}
                      error={obtenerError(indice, campo.fila, columna.campo)}
                    />
                  </TableCell>
                ))}
                <TableCell className="p-1.5 align-top">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    title="Quitar fila de la importación"
                    onClick={() => eliminarFila(indice)}
                    disabled={estaImportando}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </table>

        {filasVisibles.length === 0 && (
          <div className="flex flex-col items-center gap-2 p-8 text-sm text-muted-foreground">
            <CheckCircle2 className="h-8 w-8 text-green-500" />
            {totalFilas === 0 ? `No hay ${plural} para importar.` : "No quedan filas con errores. Ya puedes importar."}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2 border-t pt-4">
        <Button variant="outline" onClick={onCancelar} disabled={estaImportando}>
          Cancelar
        </Button>
        <Button onClick={enviar} disabled={estaImportando || totalFilas === 0} className="gap-2">
          {estaImportando && <Loader2 className="h-4 w-4 animate-spin" />}
          {estaImportando ? "Importando..." : `Importar ${pluralizar(totalFilas, singular, plural)}`}
        </Button>
      </div>
    </div>
  )
}
