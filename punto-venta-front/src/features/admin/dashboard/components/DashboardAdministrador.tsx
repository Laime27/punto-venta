import { ReporteIndicadores } from "@/features/reporte/components/ReporteIndicadores";
import { ReporteGraficoCard } from "@/features/reporte/components/graficos/ReporteGraficoCard";
import { ReporteGraficoBarras } from "@/features/reporte/components/graficos/ReporteGraficoBarras";
import { ReporteGraficoBarrasHorizontal } from "@/features/reporte/components/graficos/ReporteGraficoBarrasHorizontal";
import { ReporteGraficoDona } from "@/features/reporte/components/graficos/ReporteGraficoDona";
import { useReporteFormato } from "@/features/reporte/hooks/useReporteFormato";
import { useSegmentosGrafico } from "@/features/reporte/hooks/useSegmentosGrafico";
import type { IndicadorReporte } from "@/features/reporte/types/ReporteType";
import { useDashboardHook } from "../hooks/useDashboardHook";
import { DashboardStockBajo } from "./DashboardStockBajo";
import { DashboardUltimasVentas } from "./DashboardUltimasVentas";

export function DashboardAdministrador() {
  const { datos, cargando } = useDashboardHook();
  const { moneda, monedaCompacta, porcentaje, numero, fecha } = useReporteFormato();

  const metodosPago = useSegmentosGrafico(
    (datos?.metodos_pago ?? []).map((metodo) => ({ clave: `metodo-${metodo.id}`, nombre: metodo.nombre, valor: metodo.total }))
  );
  const evolucion = (datos?.evolucion ?? []).map((dia) => ({ etiqueta: fecha(dia.fecha).slice(0, 5), valor: dia.total }));
  const masVendidos = (datos?.mas_vendidos ?? []).map((producto) => ({ etiqueta: producto.nombre, valor: producto.cantidad }));

  const indicadores: IndicadorReporte[] = [
    {
      titulo: "Ventas de hoy",
      valor: moneda(datos?.hoy.total_ventas ?? 0),
      detalle: `${datos?.hoy.cantidad_ventas ?? 0} ventas · Ayer: ${moneda(datos?.ayer.total_ventas ?? 0)}`,
    },
    {
      titulo: "Ventas del mes",
      valor: moneda(datos?.mes.total_ventas ?? 0),
      detalle: `Utilidad ${moneda(datos?.mes.utilidad_bruta ?? 0)} · Margen ${porcentaje(datos?.mes.margen ?? 0)}`,
      tono: "positivo",
    },
    {
      titulo: "Por cobrar",
      valor: moneda(datos?.por_cobrar.total ?? 0),
      detalle: `Vencido: ${moneda(datos?.por_cobrar.vencido ?? 0)}`,
      tono: (datos?.por_cobrar.vencido ?? 0) > 0 ? "negativo" : "neutro",
    },
    {
      titulo: datos?.caja.abierta ? "Caja abierta" : "Caja cerrada",
      valor: datos?.caja.abierta ? moneda(datos.caja.saldo_teorico ?? 0) : "-",
      detalle: datos?.caja.abierta ? `Efectivo esperado · ${datos.caja.abierto_por ?? ""}` : "No hay una caja abierta",
      tono: datos?.caja.abierta ? "neutro" : "alerta",
    },
  ];

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Resumen del negocio al día de hoy.</p>
      </div>

      <ReporteIndicadores indicadores={indicadores} cargando={cargando} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[3fr_2fr]">
        <ReporteGraficoCard
          titulo="Ventas de los últimos 7 días"
          cargando={cargando}
          vacio={evolucion.every((dia) => dia.valor === 0)}
        >
          <ReporteGraficoBarras datos={evolucion} nombreSerie="Total vendido" formatear={moneda} formatearEje={monedaCompacta} />
        </ReporteGraficoCard>
        <ReporteGraficoCard titulo="Ingresos del mes por método de pago" cargando={cargando} vacio={metodosPago.length === 0}>
          <ReporteGraficoDona segmentos={metodosPago} formatear={moneda} />
        </ReporteGraficoCard>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ReporteGraficoCard titulo="Más vendidos del mes" descripcion="Por unidades vendidas" cargando={cargando} vacio={masVendidos.length === 0}>
          <ReporteGraficoBarrasHorizontal datos={masVendidos} nombreSerie="Unidades" formatear={numero} color="var(--serie-3)" />
        </ReporteGraficoCard>
        <DashboardStockBajo
          productos={datos?.stock_bajo ?? []}
          total={datos?.inventario.stock_bajo ?? 0}
          porAgotarse={datos?.inventario.por_agotarse ?? 0}
          cargando={cargando}
        />
      </div>

      <DashboardUltimasVentas ventas={datos?.ultimas_ventas ?? []} cargando={cargando} />
    </div>
  );
}
