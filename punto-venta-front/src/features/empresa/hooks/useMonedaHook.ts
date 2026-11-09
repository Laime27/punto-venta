import { SIMBOLO_MONEDA_DEFAULT } from "@/lib/constants";
import { formatearMoneda } from "@/lib/utils";
import { useEmpresaHook } from "./useEmpresaHook";

export const useMonedaHook = () => {
  const { empresa } = useEmpresaHook();
  const simbolo = empresa?.moneda_simbolo ?? SIMBOLO_MONEDA_DEFAULT;

  const formatearMonto = (valor: number | string | null | undefined) =>
    `${simbolo} ${formatearMoneda(valor)}`;

  return {
    simbolo,
    formatearMonto,
  };
};
