import { isAxiosError } from "axios";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

export const marcarErroresDelServidor = <T extends FieldValues>(error: unknown, setError: UseFormSetError<T>) => {
  if (!isAxiosError(error) || error.response?.status !== 422) return;

  const errores: Record<string, string[]> = error.response.data?.errors ?? {};
  Object.entries(errores).forEach(([campo, [mensaje]]) =>
    setError(campo as Path<T>, { type: "server", message: mensaje }),
  );
};
