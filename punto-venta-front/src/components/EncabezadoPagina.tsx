import type { ReactNode } from "react"
import { ArrowLeft } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface EncabezadoPaginaProps {
  titulo: ReactNode
  antetitulo?: ReactNode
  descripcion?: ReactNode
  total?: number
  etiquetas?: ReactNode
  acciones?: ReactNode
  onVolver?: () => void
  children?: ReactNode
}

export function EncabezadoPagina({
  titulo,
  antetitulo,
  descripcion,
  total,
  etiquetas,
  acciones,
  onVolver,
  children,
}: EncabezadoPaginaProps) {
  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            {onVolver && (
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="shrink-0"
                onClick={onVolver}
                title="Volver"
                aria-label="Volver"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
            )}
            <div className="min-w-0">
              {antetitulo && (
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{antetitulo}</p>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-2xl font-bold tracking-tight">{titulo}</h1>
                {total !== undefined && <Badge>{total}</Badge>}
                {etiquetas}
              </div>
              {descripcion && <p className="text-sm text-muted-foreground">{descripcion}</p>}
            </div>
          </div>
          {acciones && <div className="flex flex-wrap items-center gap-2">{acciones}</div>}
        </div>
        {children && <div className="border-t pt-4">{children}</div>}
      </CardContent>
    </Card>
  )
}
