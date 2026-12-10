import { useConfirmDialog } from "@/hooks/useConfirmDialog";
import { useListadoPaginado } from "@/hooks/useListadoPaginado";
import { useMutacionConAviso } from "@/hooks/useMutacionConAviso";
import { anularOrdenCompra, listarOrdenesCompra } from "../../services/OrdenCompraService";

const CLAVE = "ordenesCompra";

export const useOrdenCompraListar = () => {
  const confirmacionAnular = useConfirmDialog();

  const listado = useListadoPaginado({
    clave: CLAVE,
    filtros: undefined,
    consultar: (page) => listarOrdenesCompra(page),
  });

  const anular = useMutacionConAviso({
    mutationFn: anularOrdenCompra,
    exito: "Orden de compra anulada",
    error: "No se pudo anular la orden de compra",
    invalidar: [CLAVE],
  });

  const confirmarAnulacion = async () => {
    if (confirmacionAnular.idSeleccionado) await anular.mutateAsync(confirmacionAnular.idSeleccionado);
  };

  return {
    data: { ordenesCompra: listado.items, isLoading: listado.isLoading, total: listado.total },
    pagination: listado.pagination,
    anulacion: { ...confirmacionAnular, confirmar: confirmarAnulacion },
  };
};
