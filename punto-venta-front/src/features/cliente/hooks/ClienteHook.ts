import { listarCliente, obtenerClienteId } from "../services/ClienteService";
import type { ClienteType } from "../types/ClienteType";
import type { ClienteFormData } from "../validations/ClienteValidation";
import {
  useCreateClienteMutation,
  useUpdateClienteMutation,
  useDeleteClienteMutation,
} from "./useClienteMutations";
import { useFiltros } from "@/hooks/useFiltros";
import { useListadoPaginado } from "@/hooks/useListadoPaginado";
import { useModalEdicion } from "@/hooks/useModalEdicion";

export const useClienteHook = () => {
  const filtros = useFiltros({ search: "" });

  const listado = useListadoPaginado({
    clave: "clientes",
    filtros: filtros.consulta,
    consultar: (page, { search }) => listarCliente(page, search),
  });

  const modal = useModalEdicion<ClienteType>({
    clave: "cliente",
    obtener: obtenerClienteId,
    mensajeError: "Error al obtener el cliente",
  });

  const crear = useCreateClienteMutation();
  const actualizar = useUpdateClienteMutation();
  const eliminar = useDeleteClienteMutation({ onSuccess: listado.retrocederSiQuedaVacia });

  const onModalSubmit = async (data: ClienteFormData) => {
    if (modal.selected) await actualizar.mutateAsync({ id: modal.selected.id, data });
    else await crear.mutateAsync(data);
    modal.cerrarModal();
  };

  return {
    data: { clientes: listado.items, isLoading: listado.isLoading, total: listado.total },
    pagination: listado.pagination,
    filtros,
    modal: { ...modal, onModalSubmit },
    eliminar: eliminar.mutate,
  };
};
