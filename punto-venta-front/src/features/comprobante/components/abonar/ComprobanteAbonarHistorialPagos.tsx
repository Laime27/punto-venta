import { formatearMoneda } from "@/lib/utils";
import { History, CheckCircle2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useMonedaHook } from "@/features/empresa/hooks/useMonedaHook";
import { useComprobantePagos } from "../../hooks/useComprobantePagos";
import type { ComprobantePagoType } from "../../types/ComprobanteType";
import { ComprobantePagoFila } from "../ComprobantePagoFila";

interface Props {
  pagos?: ComprobantePagoType[];
}

export function ComprobanteAbonarHistorialPagos({ pagos = [] }: Props) {
  const { simbolo } = useMonedaHook();
  const { totalPagado, totalAlVender, totalAbonos } = useComprobantePagos(pagos);

  return (
    <Card className="shadow-sm">
      <CardHeader className="p-4 sm:p-5 border-b">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            Pagos Ya Realizados
          </CardTitle>
          <span className="text-xs font-semibold text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
            {pagos.length} {pagos.length === 1 ? "pago" : "pagos"}
          </span>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-5 space-y-3">
        <div className="space-y-1.5 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" /> Total pagado:
            </span>
            <span className="font-black text-sm text-emerald-700 dark:text-emerald-300">
              {simbolo} {formatearMoneda(totalPagado)}
            </span>
          </div>
          <div className="flex justify-between text-emerald-800/80 dark:text-emerald-300/80 font-semibold">
            <span>Al vender {simbolo} {formatearMoneda(totalAlVender)}</span>
            <span>Abonos {simbolo} {formatearMoneda(totalAbonos)}</span>
          </div>
        </div>

        {pagos.length === 0 ? (
          <p className="py-4 text-center text-xs text-muted-foreground border border-dashed rounded-lg">
            No se han registrado pagos previos para este comprobante.
          </p>
        ) : (
          <div className="max-h-72 overflow-y-auto pr-1 divide-y">
            {pagos.map((pago) => (
              <ComprobantePagoFila key={pago.id} pago={pago} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
