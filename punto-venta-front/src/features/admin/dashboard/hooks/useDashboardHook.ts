import { useQuery } from "@tanstack/react-query";
import { obtenerDashboard } from "../services/DashboardService";

const MINUTO = 60_000;

export const useDashboardHook = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: obtenerDashboard,
    refetchInterval: MINUTO,
  });

  return { datos: data, cargando: isLoading };
};
