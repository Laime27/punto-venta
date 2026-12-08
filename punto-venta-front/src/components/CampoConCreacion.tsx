import type { ReactNode, SyntheticEvent } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Puede } from "@/features/auth/components/Puede"
import type { RequisitoPermiso } from "@/features/auth/hooks/usePermisos"

interface CampoConCreacionProps {
  children: ReactNode
  modal: ReactNode
  titulo: string
  permiso: RequisitoPermiso
  onCrear: () => void
}

const aislarDelFormularioPadre = (evento: SyntheticEvent) => evento.stopPropagation()

export function CampoConCreacion({ children, modal, titulo, permiso, onCrear }: CampoConCreacionProps) {
  return (
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1">{children}</div>
      <Puede permiso={permiso}>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-10 shrink-0"
          title={titulo}
          aria-label={titulo}
          onClick={onCrear}
        >
          <Plus className="size-4" />
        </Button>
        <div className="contents" onSubmit={aislarDelFormularioPadre} onKeyDown={aislarDelFormularioPadre}>
          {modal}
        </div>
      </Puede>
    </div>
  )
}
