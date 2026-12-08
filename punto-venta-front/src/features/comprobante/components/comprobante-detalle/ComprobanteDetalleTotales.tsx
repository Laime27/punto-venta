import { formatearMoneda } from "@/lib/utils";
import { ReceiptText } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useMonedaHook } from "@/features/empresa/hooks/useMonedaHook";
import { useComprobantePagos } from "../../hooks/useComprobantePagos";
import type { ComprobanteType } from "../../types/ComprobanteType";

interface Props {
  comprobante: ComprobanteType;
}

export function ComprobanteDetalleTotales({ comprobante }: Props) {
  const { simbolo } = useMonedaHook();
  const { totalAlVender, totalAbonos, cantidadAbonos } = useComprobantePagos(comprobante.pagos);
  const creditos = comprobante.creditos || [];
  const esCredito = creditos.length > 0;
  const tieneDescuento = Number(comprobante.descuento || 0) > 0;
  const saldoPendiente = creditos.reduce((total, credito) => total + Number(credito.saldo_pendiente || 0), 0);

  return (
    <Card className="p-3.5 sm:p-4 shadow-sm space-y-3">
      <span className="text-sm font-bold text-foreground flex items-center gap-1.5 uppercase tracking-wide">
        <ReceiptText className="h-4 w-4 text-primary" /> Resumen de Totales
      </span>
      <div className="space-y-2.5 pt-1">
        <div className="flex justify-between text-sm font-semibold text-foreground">
          <span>Subtotal</span>
          <span>{simbolo} {formatearMoneda(comprobante.subtotal || 0)}</span>
        </div>
        {tieneDescuento && (
          <div className="flex justify-between text-sm font-semibold text-foreground">
            <span>Descuento</span>
            <span>-{simbolo} {formatearMoneda(comprobante.descuento || 0)}</span>
          </div>
        )}
        <div className="flex justify-between font-extrabold text-xl pt-2 border-t text-foreground">
          <span>Total</span>
          <span className="text-primary">
            {simbolo} {formatearMoneda(comprobante.total || 0)}
          </span>
        </div>
        {esCredito && (
          <div className="space-y-1.5 text-sm font-semibold text-muted-foreground">
            <div className="flex justify-between">
              <span>Pagado al vender</span>
              <span>-{simbolo} {formatearMoneda(totalAlVender)}</span>
            </div>
            <div className="flex justify-between">
              <span>Abonos ({cantidadAbonos})</span>
              <span>-{simbolo} {formatearMoneda(totalAbonos)}</span>
            </div>
          </div>
        )}
        {saldoPendiente > 0 && (
          <div className="flex justify-between text-sm font-bold text-amber-900 bg-amber-100/70 p-2 rounded border border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800">
            <span>Saldo Pendiente</span>
            <span>{simbolo} {formatearMoneda(saldoPendiente)}</span>
          </div>
        )}
      </div>
    </Card>
  );
}
