import { CreditCard } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { ComprobantePagoType } from "../../types/ComprobanteType";
import { ComprobantePagoFila } from "../ComprobantePagoFila";

interface Props {
  pagos?: ComprobantePagoType[];
}

export function ComprobanteDetallePagos({ pagos = [] }: Props) {
  return (
    <Card className="p-3.5 sm:p-4 shadow-sm space-y-2">
      <span className="text-sm font-bold text-foreground flex items-center gap-1.5 uppercase tracking-wide">
        <CreditCard className="h-4 w-4 text-primary" /> Pagos Realizados
      </span>
      {pagos.length > 0 ? (
        <div className="divide-y">
          {pagos.map((pago) => (
            <ComprobantePagoFila key={pago.id} pago={pago} />
          ))}
        </div>
      ) : (
        <p className="text-sm font-medium text-foreground pt-1">Sin detalles de pagos</p>
      )}
    </Card>
  );
}
