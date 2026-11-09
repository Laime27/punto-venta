import { ReporteTabla } from "@/features/reporte/components/ReporteTabla";
import { useReporteFormato } from "@/features/reporte/hooks/useReporteFormato";
import type { ColumnaReporte } from "@/features/reporte/types/ReporteType";
import type { UltimaVentaType } from "../types/DashboardType";

interface Props {
  ventas: UltimaVentaType[];
  cargando: boolean;
}

export function DashboardUltimasVentas({ ventas, cargando }: Props) {
  const { moneda } = useReporteFormato();

  const columnas: ColumnaReporte<UltimaVentaType>[] = [
    { titulo: "Documento", celda: (fila) => <span className="font-medium">{fila.documento}</span> },
    { titulo: "Cliente", celda: (fila) => fila.cliente ?? "-" },
    { titulo: "Fecha", celda: (fila) => fila.fecha },
    { titulo: "Forma de pago", celda: (fila) => <span className="capitalize">{fila.forma_pago}</span> },
    { titulo: "Total", celda: (fila) => <span className="font-semibold">{moneda(fila.total)}</span>, alinear: "right" },
  ];

  return (
    <ReporteTabla
      titulo="Últimas ventas"
      columnas={columnas}
      filas={ventas}
      claveFila={(fila) => fila.id}
      cargando={cargando}
      mensajeVacio="Todavía no hay ventas registradas."
    />
  );
}
