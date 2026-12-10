import {
  listarCategoria,
  crearCategoria,
  actualizarCategoria,
  eliminarCategoria,
  obtenerCategoriaId,
} from "../services/CategoriaService";
import type { CategoriaType } from "../types/CategoriaType";
import { useFiltros } from "@/hooks/useFiltros";
import { useListadoPaginado } from "@/hooks/useListadoPaginado";
import { useModalEdicion } from "@/hooks/useModalEdicion";
import { useMutacionConAviso } from "@/hooks/useMutacionConAviso";

const CLAVE = "categorias";

export const useCategoriaHook = () => {
  const filtros = useFiltros({ search: "" });

  const listado = useListadoPaginado({
    clave: CLAVE,
    filtros: filtros.consulta,
    consultar: (page, { search }) => listarCategoria(page, search),
  });

  const modal = useModalEdicion<CategoriaType>({
    clave: "categoria",
    obtener: obtenerCategoriaId,
    mensajeError: "Error al obtener la categoria",
  });

  const crear = useMutacionConAviso({
    mutationFn: (nombre: string) => crearCategoria(nombre),
    exito: "Categoria creada correctamente",
    error: "Error al crear la categoría",
    invalidar: [CLAVE],
  });

  const actualizar = useMutacionConAviso({
    mutationFn: ({ id, nombre }: { id: number; nombre: string }) => actualizarCategoria(id, nombre),
    exito: "Categoria actualizada correctamente",
    error: "Error al actualizar la categoría",
    invalidar: [CLAVE],
  });

  const eliminar = useMutacionConAviso({
    mutationFn: (id: number) => eliminarCategoria(id),
    exito: "Categoria eliminada correctamente",
    error: "Error al eliminar la categoría",
    invalidar: [CLAVE],
    onSuccess: listado.retrocederSiQuedaVacia,
  });

  const onModalSubmit = async (nombre: string) => {
    if (modal.selected) await actualizar.mutateAsync({ id: modal.selected.id, nombre });
    else await crear.mutateAsync(nombre);
    modal.cerrarModal();
  };

  return {
    data: { categorias: listado.items, isLoading: listado.isLoading, total: listado.total },
    pagination: listado.pagination,
    filtros,
    modal: { ...modal, onModalSubmit },
    eliminar: eliminar.mutate,
  };
};
