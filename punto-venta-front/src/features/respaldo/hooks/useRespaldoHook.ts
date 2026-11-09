import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/errorHandler";
import { descargarArchivo } from "@/lib/utils";
import { descargarRespaldo } from "../services/RespaldoService";

export const useRespaldoHook = () => {
  const { mutate, isPending } = useMutation({
    mutationFn: descargarRespaldo,
    onSuccess: ({ archivo, nombre }) => descargarArchivo(archivo, nombre),
    onError: (error) => toast.error(getErrorMessage(error, "No se pudo generar la copia de seguridad")),
  });

  return {
    descargar: () => mutate(),
    descargando: isPending,
  };
};
