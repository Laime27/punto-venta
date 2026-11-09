import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useActualizacion } from "../hooks/useActualizacion";

export function AvisoActualizacion() {
  const { actualizacion, instalando, porcentaje, instalar, posponer } = useActualizacion();

  if (!actualizacion) return null;

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && !instalando && posponer()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nueva versión disponible: {actualizacion.version}</DialogTitle>
          <DialogDescription>
            {actualizacion.notas || "Incluye mejoras y correcciones."} Tus datos se conservan.
          </DialogDescription>
        </DialogHeader>

        {instalando && (
          <div className="space-y-2">
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-primary transition-all" style={{ width: `${porcentaje ?? 100}%` }} />
            </div>
            <p className="text-sm text-muted-foreground">
              {porcentaje === null ? "Preparando la descarga..." : `Descargando ${porcentaje}%`}. El sistema se reiniciará solo.
            </p>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={posponer} disabled={instalando}>
            Más tarde
          </Button>
          <Button onClick={instalar} disabled={instalando} className="gap-2">
            {instalando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            {instalando ? "Actualizando..." : "Actualizar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
