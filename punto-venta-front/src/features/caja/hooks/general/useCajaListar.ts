import { useFiltros } from "@/hooks/useFiltros";
import { useListadoPaginado } from "@/hooks/useListadoPaginado";
import { listarCajas } from "../../services/CajaService";
import { useCajaEstado } from "./useCajaEstado";
import type { FiltrosCaja } from "../../types/CajaType";

export const ESTADOS_CAJA = [
  { id: "todos", nombre: "Todos los estados" },
  { id: "abierta", nombre: "Abierta" },
  { id: "cerrada", nombre: "Cerrada" },
];

const FILTROS_INICIALES: FiltrosCaja = {
  estado: "todos",
  fecha_inicio: "",
  fecha_fin: "",
  per_page: 10,
};

export const useCajaListar = () => {
  const filtros = useFiltros(FILTROS_INICIALES);
  const { cajaActiva, isLoading: cargandoEstado } = useCajaEstado();

  const listado = useListadoPaginado({
    clave: "caja",
    filtros: filtros.consulta,
    consultar: listarCajas,
  });

  return {
    data: {
      cajas: listado.items,
      total: listado.total,
      isLoading: listado.isLoading,
      puedeAbrirCaja: !cargandoEstado && !cajaActiva,
    },
    pagination: listado.pagination,
    filtros: { ...filtros, estados: ESTADOS_CAJA },
  };
};
