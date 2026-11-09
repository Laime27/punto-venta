import { Bell, CheckCheck, Trash2, X } from "lucide-react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useNotificacionesHook } from "../hooks/useNotificacionesHook";
import { NotificacionItem } from "./NotificacionItem";

const MAXIMO_VISIBLE = 99;
const ESTILO_PANEL_LATERAL =
  "inset-x-auto inset-y-0 right-0 mt-0 h-full w-full rounded-none sm:w-[440px] [&>div:first-child]:hidden";

export function NotificacionCampana() {
  const { notificaciones, noLeidas, isLoading, idsEliminando, panel, confirmacion, funciones } = useNotificacionesHook();

  return (
    <Drawer direction="right" shouldScaleBackground={false} open={panel.abierto} onOpenChange={panel.cambiar}>
      <DrawerTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notificaciones">
          <Bell className="h-5 w-5" />
          {noLeidas > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-white">
              {noLeidas > MAXIMO_VISIBLE ? `${MAXIMO_VISIBLE}+` : noLeidas}
            </span>
          )}
        </Button>
      </DrawerTrigger>

      <DrawerContent className={ESTILO_PANEL_LATERAL}>
        <DrawerHeader className="gap-3 border-b text-left">
          <div className="flex items-start justify-between">
            <div>
              <DrawerTitle>Notificaciones</DrawerTitle>
              <DrawerDescription>{noLeidas > 0 ? `${noLeidas} sin leer` : "Todo leído"}</DrawerDescription>
            </div>
            <DrawerClose asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Cerrar">
                <X className="h-4 w-4" />
              </Button>
            </DrawerClose>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 gap-1.5"
              disabled={noLeidas === 0}
              onClick={confirmacion.pedirLeerTodas}
            >
              <CheckCheck className="h-4 w-4" />
              Leer todo
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex-1 gap-1.5 text-destructive hover:text-destructive"
              disabled={notificaciones.length === 0}
              onClick={confirmacion.pedirEliminarTodas}
            >
              <Trash2 className="h-4 w-4" />
              Eliminar todo
            </Button>
          </div>
        </DrawerHeader>

        <div data-vaul-no-drag className="flex-1 space-y-1 overflow-y-auto p-2">
          {!isLoading && notificaciones.length === 0 && (
            <p className="py-12 text-center text-sm text-muted-foreground">No tienes notificaciones.</p>
          )}
          {notificaciones.map((notificacion) => (
            <NotificacionItem
              key={notificacion.id}
              notificacion={notificacion}
              onAbrir={funciones.abrir}
              onEliminar={funciones.eliminar}
              eliminando={idsEliminando.includes(notificacion.id)}
            />
          ))}
        </div>

        <ConfirmDialog
          open={confirmacion.pendiente === "leer"}
          onClose={confirmacion.cancelar}
          onConfirm={funciones.leerTodas}
          title="¿Marcar todas como leídas?"
          description={`Se marcarán ${noLeidas} notificaciones como leídas y se verán en gris.`}
          confirmLabel="Marcar como leídas"
          icon={CheckCheck}
          destructive={false}
        />
        <ConfirmDialog
          open={confirmacion.pendiente === "eliminar"}
          onClose={confirmacion.cancelar}
          onConfirm={funciones.eliminarTodas}
          title="¿Eliminar todas las notificaciones?"
          confirmLabel="Eliminar todo"
        />
      </DrawerContent>
    </Drawer>
  );
}
