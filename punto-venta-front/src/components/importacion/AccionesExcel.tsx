import { Download, Loader2, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Puede } from "@/features/auth/components/Puede"
import type { Permiso } from "@/features/auth/types/AuthType"

interface AccionesExcelProps {
  permisoImportar: Permiso
  permisoExportar: Permiso
  exportando: boolean
  onImportar: () => void
  onExportar: () => void
}

export function AccionesExcel({ permisoImportar, permisoExportar, exportando, onImportar, onExportar }: AccionesExcelProps) {
  return (
    <>
      <Puede permiso={permisoExportar}>
        <Button variant="outline" onClick={onExportar} disabled={exportando} className="gap-2">
          {exportando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          Exportar Excel
        </Button>
      </Puede>
      <Puede permiso={permisoImportar}>
        <Button variant="outline" onClick={onImportar} className="gap-2">
          <Upload className="h-4 w-4" />
          Importar Excel
        </Button>
      </Puede>
    </>
  )
}
