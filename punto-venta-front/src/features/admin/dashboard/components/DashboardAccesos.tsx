import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { usePermisos } from "@/features/auth/hooks/usePermisos";
import { useSidebarMenu } from "@/layout/hooks/useSidebarMenu";
import type { MenuItemsProps } from "@/layout/sidebarItems";

function TarjetaAcceso({ item }: { item: MenuItemsProps }) {
  return (
    <Link to={item.url} className="group">
      <Card className="h-full transition-colors group-hover:border-primary/50 group-hover:bg-primary/5">
        <CardContent className="flex items-center gap-3 p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <item.icon className="h-5 w-5 text-primary" />
          </div>
          <span className="font-medium">{item.label}</span>
        </CardContent>
      </Card>
    </Link>
  );
}

export function DashboardAccesos() {
  const { usuario, rol } = usePermisos();
  const { puntoVenta, grupos, configuracion } = useSidebarMenu();
  const secciones = [...grupos, { label: "Configuración", items: configuracion }].filter((seccion) => seccion.items.length > 0);

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Hola, {usuario?.name}</h1>
        <p className="text-sm text-muted-foreground">{rol} · Elige a dónde quieres ir.</p>
      </div>

      {puntoVenta && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <TarjetaAcceso item={puntoVenta} />
        </div>
      )}

      {secciones.map((seccion) => (
        <section key={seccion.label} className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{seccion.label}</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {seccion.items.map((item) => (
              <TarjetaAcceso key={item.url} item={item} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
