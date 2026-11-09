import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { esEscritorio, escucharEscritorio } from "@/lib/escritorio";

const EVENTO_SERVIDOR_REINICIADO = "servidor-reiniciado";

export const useAvisoServidorReiniciado = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!esEscritorio()) return;

    const escucha = escucharEscritorio(EVENTO_SERVIDOR_REINICIADO, () => {
      toast.warning("El sistema se recuperó de un fallo. Si estabas guardando algo, revisa que se haya registrado.");
      queryClient.invalidateQueries();
    });

    return () => {
      escucha.then((dejarDeEscuchar) => dejarDeEscuchar());
    };
  }, [queryClient]);
};
