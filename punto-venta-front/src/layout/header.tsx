import {
  Info,
  LogOut,
  Menu,
  Moon,
  Sun,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { NotificacionCampana } from "@/features/notificacion/components/NotificacionCampana";
import { LicenciaAviso } from "@/features/licencia/components/LicenciaAviso";
import { useDashboardHeader } from "./hooks/useDashboardHeader";

function DashboardHeader() {
  const { theme, usuario, toggleSidebar, cambiarTema, cerrarSesion, irAcercaDe, puedeVerAcercaDe } = useDashboardHeader();

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center gap-2 sm:gap-4 border-b bg-background px-2 sm:px-4 lg:px-6">
      <Button variant="ghost" size="icon" onClick={toggleSidebar} className="shrink-0">
        <Menu className="h-5 w-5" />
        <span className="sr-only">Toggle sidebar</span>
      </Button>

      <div className="flex items-center gap-1 sm:gap-2 ml-auto">
        <LicenciaAviso />
        <NotificacionCampana />

        <Button variant="ghost" size="icon" onClick={cambiarTema}>
          {theme === "dark" ? (
            <Sun className="h-5 w-5" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Avatar>
                <AvatarImage src="/placeholder.svg?height=32&width=32" />
                <AvatarFallback>{usuario.iniciales}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <p className="text-sm font-semibold">{usuario.nombre}</p>
              <p className="text-xs font-normal text-muted-foreground">{usuario.rol}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {puedeVerAcercaDe && (
              <DropdownMenuItem onClick={irAcercaDe} className="cursor-pointer">
                <Info className="mr-2 h-4 w-4" />
                <span>Acerca de</span>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={cerrarSesion} className="cursor-pointer text-destructive focus:text-destructive">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Cerrar sesión</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

export default DashboardHeader;
