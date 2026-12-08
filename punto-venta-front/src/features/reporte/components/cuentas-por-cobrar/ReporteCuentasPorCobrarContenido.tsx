import { useNavigate } from "react-router-dom";
import { HandCoins } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { usePermisos } from "@/features/auth/hooks/usePermisos";
import { useReporteFormato } from "../../hooks/useReporteFormato";
import { ReporteIndicadores } from "../ReporteIndicadores";
import { ReporteTabla } from "../ReporteTabla";
import { ReporteGraficoCard } from "../graficos/ReporteGraficoCard";
import { ReporteGraficoBarrasHorizontal } from "../graficos/ReporteGraficoBarrasHorizontal";
import { ReporteGraficoDona } from "../graficos/ReporteGraficoDona";
import type { SegmentoColoreado } from "../../hooks/useSegmentosGrafico";
import type { ColumnaReporte, CuentaPorCobrarType, DetalleReporte, IndicadorReporte, ReporteCuentasPorCobrarType } from "../../types/ReporteType";

interface Props {
  datos?: ReporteCuentasPorCobrarType;
  cargando: boolean;
  detalle: DetalleReporte<CuentaPorCobrarType>;
}

export function ReporteCuentasPorCobrarContenido({ datos, cargando, detalle }: Props) {
  const { moneda, monedaCompacta, fecha } = useReporteFormato();
  const navigate = useNavigate();
  const { puede } = usePermisos();
  const puedeCobrar = puede("comprobante.abonar");

  const cobrar = (fila: CuentaPorCobrarType) => {
    if (fila.ventas === 1) {
      navigate(`/comprobante/${fila.comprobante_id}/abonar`);
      return;
    }
    navigate("/comprobante", { state: { cliente: { id: fila.id, nombre: fila.cliente } } });
  };
  const ind = datos?.indicadores;
  const total = ind?.total_por_cobrar ?? 0;

  const estadoDeuda: SegmentoColoreado[] = [
    { clave: "vencido", nombre: "Vencido", valor: ind?.total_vencido ?? 0, color: "var(--serie-8)" },
    { clave: "por-vencer", nombre: "Por vencer", valor: ind?.total_por_vencer ?? 0, color: "var(--serie-1)" },
  ]
    .filter((segmento) => segmento.valor > 0)
    .map((segmento) => ({ ...segmento, porcentaje: total > 0 ? (segmento.valor / total) * 100 : 0 }));

  const mayoresDeudores = (datos?.mayores_deudores ?? []).map((cliente) => ({ etiqueta: cliente.cliente, valor: cliente.saldo }));

  const indicadores: IndicadorReporte[] = [
    { titulo: "Total por cobrar", valor: moneda(total), detalle: `${ind?.clientes_con_deuda ?? 0} clientes` },
    { titulo: "Vencido", valor: moneda(ind?.total_vencido ?? 0), detalle: `${ind?.clientes_con_vencidos ?? 0} clientes con atraso`, tono: "negativo" },
    { titulo: "Por vencer", valor: moneda(ind?.total_por_vencer ?? 0), tono: "alerta" },
  ];

  const columnas: ColumnaReporte<CuentaPorCobrarType>[] = [
    {
      titulo: "Cliente",
      celda: (fila) => (
        <div>
          <p className="font-medium">{fila.cliente}</p>
          {fila.telefono && <p className="text-xs text-muted-foreground">{fila.telefono}</p>}
        </div>
      ),
    },
    {
      titulo: "Cuotas",
      celda: (fila) => fila.cuotas_pendientes,
      alinear: "right",
      ayuda: "Cantidad de cuotas que el cliente aún no termina de pagar.",
    },
    {
      titulo: "Saldo",
      celda: (fila) => <span className="font-semibold">{moneda(fila.saldo)}</span>,
      alinear: "right",
      ayuda: "Lo que el cliente todavía debe en total (ya descontados sus abonos). Saldo = Vencido + Por vencer.",
    },
    {
      titulo: "Vencido",
      celda: (fila) => <span className={fila.saldo_vencido > 0 ? "font-medium text-red-600" : ""}>{moneda(fila.saldo_vencido)}</span>,
      alinear: "right",
      ayuda: "Deuda de cuotas cuya fecha de pago ya pasó y no se pagaron. Es dinero atrasado, no lo pagado.",
    },
    {
      titulo: "Por vencer",
      celda: (fila) => moneda(fila.saldo_por_vencer),
      alinear: "right",
      ayuda: "Deuda de cuotas cuya fecha de pago todavía no llega. Aún está a tiempo.",
    },
    {
      titulo: "Próximo vencimiento",
      celda: (fila) =>
        fila.saldo_vencido > 0 ? (
          <Badge variant="destructive">Venció {fecha(fila.vencimiento_mas_antiguo)}</Badge>
        ) : (
          <span className="text-muted-foreground">{fecha(fila.vencimiento_mas_antiguo)}</span>
        ),
      alinear: "center",
      ayuda: "Fecha de la cuota pendiente más antigua. En rojo si ya pasó (desde ese día está atrasado).",
    },
    ...(puedeCobrar
      ? [
          {
            titulo: "Acción",
            celda: (fila: CuentaPorCobrarType) => (
              <Button size="sm" variant="outline" onClick={() => cobrar(fila)} className="gap-1.5">
                <HandCoins className="h-4 w-4" />
                Cobrar
              </Button>
            ),
            alinear: "center" as const,
            ayuda: "Con una sola venta pendiente abre directamente el pago; con varias, muestra sus comprobantes a crédito.",
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <ReporteIndicadores indicadores={indicadores} cargando={cargando} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[2fr_3fr]">
        <ReporteGraficoCard titulo="Estado de la deuda" cargando={cargando} vacio={estadoDeuda.length === 0}>
          <ReporteGraficoDona segmentos={estadoDeuda} formatear={moneda} />
        </ReporteGraficoCard>
        <ReporteGraficoCard titulo="Clientes con mayor saldo" descripcion="Top 10" cargando={cargando} vacio={mayoresDeudores.length === 0}>
          <ReporteGraficoBarrasHorizontal datos={mayoresDeudores} nombreSerie="Saldo" formatear={moneda} formatearEje={monedaCompacta} color="var(--serie-2)" />
        </ReporteGraficoCard>
      </div>

      <ReporteTabla
        titulo="Detalle por cliente"
        columnas={columnas}
        filas={detalle.filas}
        claveFila={(fila) => fila.id}
        cargando={detalle.cargando}
        paginacion={detalle.paginacion}
        mensajeVacio="No hay cuentas pendientes de cobro."
      />
    </div>
  );
}
