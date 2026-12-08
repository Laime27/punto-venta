import { useQuery } from "@tanstack/react-query";
import { listarImpresorasInstaladas } from "../services/AgenteImpresionService";
import type { ImpresorasInstaladasResponse } from "../types/ImpresoraType";

const REINTENTO_SIN_CONEXION = 5000;

export const useImpresorasInstaladasHook = () => {
  const { data: impresorasInstaladas = [], isSuccess, isError, isPending, isFetching, refetch } = useQuery<ImpresorasInstaladasResponse>({
    queryKey: ["agente-impresion", "impresoras"],
    queryFn: listarImpresorasInstaladas,
    retry: false,
    // Mientras el servicio no responde se reintenta solo, así detecta la conexión apenas se instale o se abra
    refetchInterval: (query) => (query.state.status === "error" ? REINTENTO_SIN_CONEXION : false),
  });

  const refrescar = () => {
    refetch();
  };

  return {
    impresorasInstaladas,
    agenteConectado: isSuccess && !isError,
    verificandoAgente: isPending,
    refrescandoLista: isFetching,
    refrescar,
  };
};
