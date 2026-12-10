import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/errorHandler";

interface OpcionesMutacion<V, R> {
  mutationFn: (variables: V) => Promise<R>;
  exito: string | ((respuesta: R) => string);
  error: string;
  invalidar: string[];
  onSuccess?: (respuesta: R) => void;
}

export const useMutacionConAviso = <V = void, R = unknown>({
  mutationFn,
  exito,
  error,
  invalidar,
  onSuccess,
}: OpcionesMutacion<V, R>) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: (respuesta) => {
      toast.success(typeof exito === "function" ? exito(respuesta) : exito);
      invalidar.forEach((clave) => queryClient.invalidateQueries({ queryKey: [clave] }));
      onSuccess?.(respuesta);
    },
    onError: (e) => toast.error(getErrorMessage(e, error)),
  });
};
