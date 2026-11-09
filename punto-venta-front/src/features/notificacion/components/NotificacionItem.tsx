import { AlertTriangle, CalendarClock, FileClock, Loader2, PackageMinus, PackageX, Vault, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { NotificacionType, TipoNotificacion } from "../types/NotificacionType";

const ESTILOS: Record<TipoNotificacion, { icono: LucideIcon; color: string }> = {
  stock_bajo: { icono: PackageX, color: "text-red-600" },
  stock_por_agotarse: { icono: PackageMinus, color: "text-amber-600" },
  cuota_vencida: { icono: AlertTriangle, color: "text-red-600" },
  cuota_por_vencer: { icono: CalendarClock, color: "text-amber-600" },
  cotizacion_por_vencer: { icono: FileClock, color: "text-blue-600" },
  caja_sin_cerrar: { icono: Vault, color: "text-amber-600" },
};

interface Props {
  notificacion: NotificacionType;
  onAbrir: (notificacion: NotificacionType) => void;
  onEliminar: (id: number) => void;
  eliminando: boolean;
}

export function NotificacionItem({ notificacion, onAbrir, onEliminar, eliminando }: Props) {
  const { icono: Icono, color } = ESTILOS[notificacion.tipo];
  const noLeida = !notificacion.leida_at;

  return (
    <div className={cn("flex items-start gap-2 rounded-md p-3 transition-colors hover:bg-muted", noLeida ? "bg-primary/5" : "bg-muted/40")}>
      <button
        type="button"
        onClick={() => onAbrir(notificacion)}
        className="flex min-w-0 flex-1 items-start gap-3 text-left"
      >
        <Icono className={cn("mt-0.5 h-4 w-4 shrink-0", noLeida ? color : "text-muted-foreground/60")} />
        <span className="min-w-0 flex-1">
          <span className={cn("block text-sm", noLeida ? "font-semibold text-foreground" : "font-normal text-muted-foreground")}>
            {notificacion.titulo}
          </span>
          <span className={cn("block text-xs", noLeida ? "text-foreground/70" : "text-muted-foreground/70")}>
            {notificacion.mensaje}
          </span>
        </span>
      </button>
      <button
        type="button"
        aria-label="Eliminar notificación"
        title="Eliminar"
        disabled={eliminando}
        onClick={() => onEliminar(notificacion.id)}
        className="shrink-0 rounded p-0.5 text-muted-foreground hover:bg-background hover:text-destructive disabled:pointer-events-none"
      >
        {eliminando ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
}
