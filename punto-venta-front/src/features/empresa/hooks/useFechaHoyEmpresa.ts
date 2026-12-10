import { useVerificarSesion } from "@/features/auth/hooks/useVerificarSesion";

export const useFechaHoyEmpresa = () => {
  const { sesion } = useVerificarSesion();

  return new Date().toLocaleDateString("en-CA", { timeZone: sesion?.empresa?.timezone });
};
