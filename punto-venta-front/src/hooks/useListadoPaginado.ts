import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { usePaginacion } from "@/hooks/usePaginacion";
import type { RespuestaPaginada } from "@/types/PaginacionType";

interface OpcionesListado<T, F> {
  clave: string;
  filtros: F;
  consultar: (page: number, filtros: F) => Promise<RespuestaPaginada<T>>;
  habilitado?: boolean;
}

export const useListadoPaginado = <T, F = undefined>({
  clave,
  filtros,
  consultar,
  habilitado = true,
}: OpcionesListado<T, F>) => {
  const { page, paginar } = usePaginacion(filtros);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: [clave, page, filtros],
    queryFn: () => consultar(page, filtros),
    enabled: habilitado,
    placeholderData: keepPreviousData,
  });

  return { ...paginar(data), isLoading, isFetching };
};
