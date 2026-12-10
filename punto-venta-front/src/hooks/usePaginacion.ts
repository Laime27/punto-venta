import { useState } from "react";
import type { Paginacion, RespuestaPaginada } from "@/types/PaginacionType";

export const usePaginacion = (filtros?: unknown) => {
  const clave = JSON.stringify(filtros ?? null);
  const [estado, setEstado] = useState({ page: 1, clave });
  const page = estado.clave === clave ? estado.page : 1;

  const setPage = (nueva: number) => setEstado({ page: nueva, clave });

  const paginar = <T>(respuesta?: RespuestaPaginada<T>) => {
    const items = respuesta?.data ?? [];
    const pagination: Paginacion = { page, totalPages: respuesta?.last_page ?? 1, setPage };

    return {
      items,
      total: respuesta?.total ?? 0,
      pagination,
      retrocederSiQuedaVacia: () => {
        if (items.length === 1 && page > 1) setPage(page - 1);
      },
    };
  };

  return { page, setPage, paginar };
};
