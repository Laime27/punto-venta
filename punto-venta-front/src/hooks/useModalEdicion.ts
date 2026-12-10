import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface OpcionesModal<T> {
  clave: string;
  obtener: (id: number) => Promise<T>;
  mensajeError: string;
}

export const useModalEdicion = <T>({ clave, obtener, mensajeError }: OpcionesModal<T>) => {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState<T | null>(null);

  const abrirCrear = () => {
    setSelected(null);
    setModalOpen(true);
  };

  const abrirEditar = async (id: number) => {
    try {
      const registro = await queryClient.fetchQuery({ queryKey: [clave, id], queryFn: () => obtener(id) });
      setSelected(registro);
      setModalOpen(true);
    } catch {
      toast.error(mensajeError);
    }
  };

  const cerrarModal = () => setModalOpen(false);

  return { modalOpen, selected, abrirCrear, abrirEditar, cerrarModal };
};
