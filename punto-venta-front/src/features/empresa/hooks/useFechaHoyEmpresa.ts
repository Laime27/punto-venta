import { useEmpresaHook } from "./useEmpresaHook";

export const useFechaHoyEmpresa = () => {
  const { empresa } = useEmpresaHook();

  return new Date().toLocaleDateString("en-CA", { timeZone: empresa?.timezone });
};
