import {
  listarProveedor,
  crearProveedor,
  actualizarProveedor,
  eliminarProveedor,
  obtenerProveedorId,
} from "../services/ProveedorService";
import type { ProveedorType } from "../types/ProveedorType";
import type { ProveedorFormData } from "../validations/ProveedorValidation";
import { useFiltros } from "@/hooks/useFiltros";
import { useListadoPaginado } from "@/hooks/useListadoPaginado";
import { useModalEdicion } from "@/hooks/useModalEdicion";
import { useMutacionConAviso } from "@/hooks/useMutacionConAviso";

const CLAVE = "proveedores";

export const useProveedorHook = () => {
  const filtros = useFiltros({ search: "" });

  const listado = useListadoPaginado({
    clave: CLAVE,
    filtros: filtros.consulta,
    consultar: (page, { search }) => listarProveedor(page, search),
  });

  const modal = useModalEdicion<ProveedorType>({
    clave: "proveedor",
    obtener: obtenerProveedorId,
    mensajeError: "Error al obtener el proveedor",
  });

  const crear = useMutacionConAviso({
    mutationFn: (data: ProveedorFormData) => crearProveedor(data),
    exito: "Proveedor creado correctamente",
    error: "Error al crear el proveedor",
    invalidar: [CLAVE],
  });

  const actualizar = useMutacionConAviso({
    mutationFn: ({ id, data }: { id: number; data: ProveedorFormData }) => actualizarProveedor(id, data),
    exito: "Proveedor actualizado correctamente",
    error: "Error al actualizar el proveedor",
    invalidar: [CLAVE],
  });

  const eliminar = useMutacionConAviso({
    mutationFn: (id: number) => eliminarProveedor(id),
    exito: "Proveedor eliminado correctamente",
    error: "Error al eliminar el proveedor",
    invalidar: [CLAVE],
    onSuccess: listado.retrocederSiQuedaVacia,
  });

  const onModalSubmit = async (data: ProveedorFormData) => {
    if (modal.selected) await actualizar.mutateAsync({ id: modal.selected.id, data });
    else await crear.mutateAsync(data);
    modal.cerrarModal();
  };

  return {
    data: { proveedores: listado.items, isLoading: listado.isLoading, total: listado.total },
    pagination: listado.pagination,
    filtros,
    modal: { ...modal, onModalSubmit },
    eliminar: eliminar.mutate,
  };
};
