import { useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";

const CAMPOS_SIN_FILTRO = ["per_page"];

const valorDe = (filtros: object, campo: string) => (filtros as Record<string, unknown>)[campo];

export const useFiltros = <F extends object>(iniciales: F, arranque: F = iniciales) => {
  const [valores, setValores] = useState<F>(arranque);
  const search = valorDe(valores, "search");
  const busqueda = useDebounce(typeof search === "string" ? search : "", 400);

  const consulta: F = "search" in valores ? { ...valores, search: busqueda } : valores;

  const tieneFiltrosActivos = Object.keys(iniciales).some(
    (campo) => !CAMPOS_SIN_FILTRO.includes(campo) && valorDe(valores, campo) !== valorDe(iniciales, campo)
  );

  const cambiarFiltros = (nuevos: Partial<F>) => setValores((prev) => ({ ...prev, ...nuevos }));

  const limpiarFiltros = () =>
    setValores((prev) => ({ ...iniciales, ...("per_page" in prev ? { per_page: prev.per_page } : {}) }));

  return { valores, consulta, tieneFiltrosActivos, cambiarFiltros, limpiarFiltros };
};
