import {
  CreditCard,
  FileText,
  FolderTree,
  Package,
  Receipt,
  ScanBarcode,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Truck,
  Users,
  Vault,
  Warehouse,
  BarChart3,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { GrupoPermisosType } from "../types/RolType";

const ICONOS: Record<string, LucideIcon> = {
  "Punto de venta": ScanBarcode,
  Caja: Vault,
  Comprobantes: Receipt,
  Cotizaciones: FileText,
  Clientes: Users,
  Productos: Package,
  Categorías: FolderTree,
  Inventario: Warehouse,
  Compras: ShoppingCart,
  Proveedores: Truck,
  Reportes: BarChart3,
  Configuración: Settings,
  Administración: ShieldCheck,
};

interface Props {
  grupos: GrupoPermisosType[];
  grupoActivoId?: number;
  seleccionados: Set<number>;
  onSeleccionar: (grupoId: number) => void;
}

export function RolGruposTabs({ grupos, grupoActivoId, seleccionados, onSeleccionar }: Props) {
  return (
    <div className="flex gap-1 overflow-x-auto border-b p-2">
      {grupos.map((grupo) => {
        const Icono = ICONOS[grupo.nombre] ?? CreditCard;
        const marcados = grupo.permisos.filter((permiso) => seleccionados.has(permiso.id)).length;
        const activo = grupo.id === grupoActivoId;

        return (
          <button
            key={grupo.id}
            type="button"
            onClick={() => onSeleccionar(grupo.id)}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              activo ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icono className="h-4 w-4" />
            {grupo.nombre}
            {marcados > 0 && (
              <span className="rounded-full bg-primary px-1.5 text-[11px] font-semibold tabular-nums text-primary-foreground">
                {marcados}/{grupo.permisos.length}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
