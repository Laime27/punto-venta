import {
  listarMetodoPago,
  crearMetodoPago,
  actualizarMetodoPago,
  cambiarEstadoMetodoPago,
  obtenerMetodoPagoId,
  type MetodoPagoPayload,
} from "../services/MetodopagoService";
import type { MetodoPagoType } from "../types/MetodopagoType";
import { useListadoPaginado } from "@/hooks/useListadoPaginado";
import { useModalEdicion } from "@/hooks/useModalEdicion";
import { useMutacionConAviso } from "@/hooks/useMutacionConAviso";

const CLAVE = "metodosPago";

export const useMetodoPagoHook = () => {
  const listado = useListadoPaginado({
    clave: CLAVE,
    filtros: undefined,
    consultar: (page) => listarMetodoPago(page),
  });

  const modal = useModalEdicion<MetodoPagoType>({
    clave: "metodoPago",
    obtener: obtenerMetodoPagoId,
    mensajeError: "Error al obtener el método de pago",
  });

  const crear = useMutacionConAviso({
    mutationFn: (payload: MetodoPagoPayload) => crearMetodoPago(payload),
    exito: "Método de pago creado correctamente",
    error: "Error al crear el método de pago",
    invalidar: [CLAVE],
  });

  const actualizar = useMutacionConAviso({
    mutationFn: ({ id, payload }: { id: number; payload: MetodoPagoPayload }) => actualizarMetodoPago(id, payload),
    exito: "Método de pago actualizado correctamente",
    error: "Error al actualizar el método de pago",
    invalidar: [CLAVE],
  });

  const cambiarEstado = useMutacionConAviso({
    mutationFn: (id: number) => cambiarEstadoMetodoPago(id),
    exito: (respuesta) => respuesta.mensaje,
    error: "Error al actualizar el estado",
    invalidar: [CLAVE],
  });

  const onModalSubmit = async (payload: MetodoPagoPayload) => {
    if (modal.selected) await actualizar.mutateAsync({ id: modal.selected.id, payload });
    else await crear.mutateAsync(payload);
    modal.cerrarModal();
  };

  return {
    data: { metodosPago: listado.items, isLoading: listado.isLoading, total: listado.total },
    pagination: listado.pagination,
    modal: { ...modal, onModalSubmit },
    cambiarEstado: cambiarEstado.mutate,
  };
};
