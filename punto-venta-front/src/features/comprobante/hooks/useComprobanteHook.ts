import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import { useFiltros } from "@/hooks/useFiltros";
import { usePaginacion } from "@/hooks/usePaginacion";
import { listarComprobantes } from "../services/ComprobanteService";
import type {
  FiltrosComprobanteType,
  ComprobanteType,
  ComprobanteMetricasType,
} from "../types/ComprobanteType";

const FILTROS_INICIALES: FiltrosComprobanteType = {
  search: "",
  estado: "todos",
  forma_pago: "todos",
  fecha_inicio: "",
  fecha_fin: "",
  cliente_id: null,
  per_page: 10,
};

const METRICAS_INICIALES: ComprobanteMetricasType = {
  total_ventas: 0,
  total_comprobantes: 0,
  total_contado: 0,
  total_credito: 0,
  total_pendiente_cobro: 0,
  total_anulados: 0,
  monto_anulado: 0,
};

interface EstadoNavegacion {
  cliente?: { id: number; nombre: string };
}

export const useComprobanteHook = () => {
  const location = useLocation();
  const clienteInicial = (location.state as EstadoNavegacion | null)?.cliente ?? null;

  const filtros = useFiltros(
    FILTROS_INICIALES,
    clienteInicial
      ? { ...FILTROS_INICIALES, cliente_id: clienteInicial.id, forma_pago: "credito", estado: "pendiente" }
      : FILTROS_INICIALES
  );
  const { page, paginar } = usePaginacion(filtros.consulta);

  const [detalleId, setDetalleId] = useState<number | null>(null);
  const [comprobanteAnular, setComprobanteAnular] = useState<ComprobanteType | null>(null);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["comprobantes", page, filtros.consulta],
    queryFn: () => listarComprobantes(page, filtros.consulta),
    placeholderData: keepPreviousData,
  });

  const listado = paginar(data?.comprobantes);

  return {
    datos: {
      comprobantes: listado.items,
      metricas: data?.metricas ?? METRICAS_INICIALES,
      total: listado.total,
      isLoading,
      isFetching,
    },
    pagination: listado.pagination,
    filtros: { ...filtros, clienteInicial },
    modales: {
      detalleId,
      modalDetalleOpen: detalleId !== null,
      abrirDetalle: setDetalleId,
      cerrarDetalle: () => setDetalleId(null),
      comprobanteAnular,
      modalAnularOpen: comprobanteAnular !== null,
      abrirAnular: setComprobanteAnular,
      cerrarAnular: () => setComprobanteAnular(null),
    },
  };
};
