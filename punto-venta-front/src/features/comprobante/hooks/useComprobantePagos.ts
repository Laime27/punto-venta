import { useMemo } from "react";
import type { ComprobantePagoType } from "../types/ComprobanteType";

const sumarMontos = (pagos: ComprobantePagoType[]) =>
  Number(pagos.reduce((total, pago) => total + Number(pago.monto || 0), 0).toFixed(2));

export const useComprobantePagos = (pagos: ComprobantePagoType[] = []) =>
  useMemo(() => {
    const abonos = pagos.filter((pago) => pago.tipo === "abono");
    const pagosAlVender = pagos.filter((pago) => pago.tipo !== "abono");

    return {
      totalAlVender: sumarMontos(pagosAlVender),
      totalAbonos: sumarMontos(abonos),
      totalPagado: sumarMontos(pagos),
      cantidadAbonos: abonos.length,
    };
  }, [pagos]);
