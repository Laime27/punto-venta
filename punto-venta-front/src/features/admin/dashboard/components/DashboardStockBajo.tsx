import { StockBadge } from "@/components/StockBadge";
import { ReporteTabla } from "@/features/reporte/components/ReporteTabla";
import type { ColumnaReporte } from "@/features/reporte/types/ReporteType";
import type { StockBajoType } from "../types/DashboardType";

interface Props {
  productos: StockBajoType[];
  total: number;
  porAgotarse: number;
  cargando: boolean;
}

const COLUMNAS: ColumnaReporte<StockBajoType>[] = [
  {
    titulo: "Producto",
    celda: (fila) => (
      <div>
        <p className="font-medium">{fila.nombre}</p>
        <p className="text-xs text-muted-foreground">{fila.codigo_barras}</p>
      </div>
    ),
  },
  { titulo: "Stock", celda: (fila) => <StockBadge stock={fila.stock} stockMinimo={fila.stock_minimo} />, alinear: "right" },
  { titulo: "Mínimo", celda: (fila) => Number(fila.stock_minimo), alinear: "right" },
];

export function DashboardStockBajo({ productos, total, porAgotarse, cargando }: Props) {
  return (
    <ReporteTabla
      titulo={`Stock bajo (${total}) · Por agotarse (${porAgotarse})`}
      columnas={COLUMNAS}
      filas={productos}
      claveFila={(fila) => fila.id}
      cargando={cargando}
      mensajeVacio="No hay productos con stock bajo."
    />
  );
}
