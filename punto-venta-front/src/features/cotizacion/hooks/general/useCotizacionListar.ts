import { useFiltros } from "@/hooks/useFiltros";
import { useListadoPaginado } from "@/hooks/useListadoPaginado";
import { listarCotizaciones } from "../../services/CotizacionService";
import { rangoFechasCotizacionSchema } from "../../validations/CotizacionValidation";
import type { FiltrosCotizacionType } from "../../types/CotizacionType";

const ESTADOS = [
  { id: "todos", nombre: "Todos los estados" },
  { id: "PENDIENTE", nombre: "Pendiente" },
  { id: "ACEPTADA", nombre: "Aceptada" },
  { id: "RECHAZADA", nombre: "Rechazada" },
  { id: "VENCIDA", nombre: "Vencida" },
];

const FILTROS_INICIALES: FiltrosCotizacionType = {
  search: "",
  estado: "todos",
  cliente_id: null,
  fecha_inicio: "",
  fecha_fin: "",
};

export const useCotizacionListar = () => {
  const filtros = useFiltros(FILTROS_INICIALES);

  const validacion = rangoFechasCotizacionSchema.safeParse(filtros.valores);
  const errorFechas = validacion.success ? null : validacion.error.issues[0]?.message ?? null;

  const listado = useListadoPaginado({
    clave: "cotizaciones",
    filtros: filtros.consulta,
    consultar: listarCotizaciones,
    habilitado: !errorFechas,
  });

  return {
    data: { cotizaciones: listado.items, isLoading: listado.isLoading, total: listado.total },
    pagination: listado.pagination,
    filtros: { ...filtros, estados: ESTADOS, errorFechas },
  };
};
