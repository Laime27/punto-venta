import { SIMBOLO_MONEDA_DEFAULT } from "@/lib/constants";
import { formatearMoneda } from "@/lib/utils";
import { useVerificarSesion } from "@/features/auth/hooks/useVerificarSesion";

export const useMonedaHook = () => {
  const { sesion } = useVerificarSesion();
  const simbolo = sesion?.empresa?.moneda_simbolo ?? SIMBOLO_MONEDA_DEFAULT;

  const formatearMonto = (valor: number | string | null | undefined) =>
    `${simbolo} ${formatearMoneda(valor)}`;

  return {
    simbolo,
    formatearMonto,
  };
};
