import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useFiltros } from "@/hooks/useFiltros";
import { usePaginacion } from "@/hooks/usePaginacion";
import { useMutacionConAviso } from "@/hooks/useMutacionConAviso";
import { listarProductos, eliminarProducto } from "../services/ProductoService";
import type { FiltrosProductosType } from "../types/ProductoType";

const CLAVE = "productos";

const FILTROS_INICIALES: FiltrosProductosType = {
  categoria_id: null,
  disponibilidad: undefined,
  stock: "todos",
  search: "",
};

export const useProductoHook = () => {
  const filtros = useFiltros(FILTROS_INICIALES);
  const { page, paginar } = usePaginacion(filtros.consulta);

  const { data, isLoading } = useQuery({
    queryKey: [CLAVE, page, filtros.consulta],
    queryFn: () => listarProductos(page, filtros.consulta),
    placeholderData: keepPreviousData,
  });

  const listado = paginar(data?.productos);

  const eliminar = useMutacionConAviso({
    mutationFn: (id: number) => eliminarProducto(id),
    exito: "Producto eliminado correctamente",
    error: "Error al eliminar el producto",
    invalidar: [CLAVE],
    onSuccess: listado.retrocederSiQuedaVacia,
  });

  return {
    datos: { productos: listado.items, isLoading, total: listado.total, stats: data?.stats },
    pagination: listado.pagination,
    filtros,
    eliminar: eliminar.mutateAsync,
  };
};
