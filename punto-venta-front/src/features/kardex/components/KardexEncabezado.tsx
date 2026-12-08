import { FileSpreadsheet, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EncabezadoPagina } from "@/components/EncabezadoPagina";
import type { KardexProductoType } from "../types/KardexType";

interface Props {
  producto: KardexProductoType;
  exportando: boolean;
  onExportar: () => void;
  onVolver: () => void;
}

export function KardexEncabezado({ producto, exportando, onExportar, onVolver }: Props) {
  const detalle = [
    producto.codigo_barras ? `Código ${producto.codigo_barras}` : null,
    producto.categoria?.nombre,
    producto.unidad?.nombre,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <EncabezadoPagina
      antetitulo="Kardex del producto"
      titulo={producto.nombre}
      etiquetas={producto.deleted_at && <Badge variant="destructive">Eliminado</Badge>}
      descripcion={detalle}
      onVolver={onVolver}
      acciones={
        <Button variant="outline" onClick={onExportar} disabled={exportando} className="gap-2">
          {exportando ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4" />}
          Exportar Excel
        </Button>
      }
    />
  );
}
