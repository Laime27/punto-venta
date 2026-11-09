import { DatabaseBackup, Download, Info, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useRespaldoHook } from "./hooks/useRespaldoHook";

export default function Respaldo() {
  const { descargar, descargando } = useRespaldoHook();

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Copia de seguridad</h1>
        <p className="text-sm text-muted-foreground">Descarga toda la información del sistema y guárdala donde prefieras.</p>
      </div>

      <Card className="max-w-2xl">
        <CardContent className="space-y-5 p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <DatabaseBackup className="h-6 w-6 text-primary" />
            </div>
            <div className="space-y-1">
              <h2 className="font-semibold">Base de datos completa</h2>
              <p className="text-sm text-muted-foreground">
                Incluye productos, ventas, clientes, caja, inventario, usuarios y configuración.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Guárdala en una memoria USB o en la nube. El archivo contiene datos sensibles del negocio y no incluye las imágenes de los productos.</span>
          </div>

          <Button onClick={descargar} disabled={descargando} className="gap-2">
            {descargando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            {descargando ? "Generando..." : "Descargar copia de seguridad"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
