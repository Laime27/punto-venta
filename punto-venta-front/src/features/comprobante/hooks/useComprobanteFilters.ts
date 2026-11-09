import type { FiltrosComprobanteType } from "../types/ComprobanteType";

export const ESTADOS_COMPROBANTE = [
  { id: "todos", nombre: "Todos los estados" },
  { id: "pagado", nombre: "Pagado" },
  { id: "pendiente", nombre: "Pendiente" },
  { id: "anulado", nombre: "Anulado" },
];

export const FORMAS_PAGO_COMPROBANTE = [
  { id: "todos", nombre: "Todas las formas" },
  { id: "contado", nombre: "Contado" },
  { id: "credito", nombre: "Crédito" },
];

interface UseComprobanteFiltersProps {
  search: string;
  filtros: FiltrosComprobanteType;
  onLimpiar: () => void;
}

export function useComprobanteFilters({
  search,
  filtros,
  onLimpiar,
}: UseComprobanteFiltersProps) {
  const tieneFiltrosActivos = Boolean(
    search ||
      (filtros.estado && filtros.estado !== "todos") ||
      (filtros.forma_pago && filtros.forma_pago !== "todos") ||
      filtros.fecha_inicio ||
      filtros.fecha_fin ||
      filtros.cliente_id
  );

  return {
    estados: ESTADOS_COMPROBANTE,
    formasPago: FORMAS_PAGO_COMPROBANTE,
    tieneFiltrosActivos,
    handleLimpiar: onLimpiar,
  };
}
