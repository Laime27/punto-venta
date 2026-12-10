import { useNavigate, useParams } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/errorHandler";
import { descargarArchivo } from "@/lib/utils";
import { useFiltros } from "@/hooks/useFiltros";
import { usePaginacion } from "@/hooks/usePaginacion";
import { exportarKardex, obtenerKardex } from "../services/KardexService";
import { filtrosKardexSchema } from "../validations/KardexValidation";
import type { FiltrosKardexType } from "../types/KardexType";

const FILTROS_INICIALES: FiltrosKardexType = { fecha_inicio: "", fecha_fin: "" };

export const useKardexHook = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const productoId = Number(id);

  const filtros = useFiltros(FILTROS_INICIALES);
  const { page, paginar } = usePaginacion(filtros.valores);

  const validacion = filtrosKardexSchema.safeParse(filtros.valores);
  const errorFechas = validacion.success ? null : validacion.error.issues[0]?.message ?? null;

  const { data, isLoading, isFetching, isError } = useQuery({
    queryKey: ["kardex", productoId, page, filtros.valores],
    queryFn: () => obtenerKardex(productoId, page, filtros.valores),
    enabled: !!productoId && !errorFechas,
    placeholderData: keepPreviousData,
  });

  const movimientos = paginar(data?.movimientos);

  const { mutate: exportar, isPending: exportando } = useMutation({
    mutationFn: () => exportarKardex(productoId, filtros.valores),
    onSuccess: (archivo) => descargarArchivo(archivo, `kardex_${data?.producto.nombre ?? productoId}.xlsx`),
    onError: (error) => toast.error(getErrorMessage(error, "No se pudo exportar el kardex")),
  });

  return {
    estado: {
      producto: data?.producto,
      resumen: data?.resumen,
      movimientos: movimientos.items,
      isLoading,
      isFetching,
      isError,
      exportando,
    },
    pagination: movimientos.pagination,
    filtros: { ...filtros, errorFechas },
    funciones: {
      exportar: () => exportar(),
      volver: () => navigate("/producto"),
    },
  };
};
