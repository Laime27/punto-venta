import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useMutationState, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/errorHandler";
import {
  alModificarDatos,
  eliminarNotificacion,
  eliminarTodasNotificaciones,
  listarNotificaciones,
  marcarNotificacionLeida,
  marcarTodasLeidas,
  sincronizarNotificaciones,
} from "../services/NotificacionService";
import type { NotificacionType } from "../types/NotificacionType";

const QUERY_KEY = ["notificaciones"];
const CLAVE_ELIMINAR = ["notificaciones", "eliminar"];

type AccionMasiva = "leer" | "eliminar";

export const useNotificacionesHook = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [panelAbierto, setPanelAbierto] = useState(false);
  const [accionPendiente, setAccionPendiente] = useState<AccionMasiva | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: listarNotificaciones,
  });

  const opciones = {
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEY }),
    onError: (error: unknown) => toast.error(getErrorMessage(error, "No se pudo actualizar la notificación")),
  };

  const { mutate: sincronizar } = useMutation({ mutationFn: sincronizarNotificaciones, ...opciones });

  useEffect(() => {
    sincronizar();
  }, [sincronizar]);

  useEffect(
    () => alModificarDatos(() => queryClient.invalidateQueries({ queryKey: QUERY_KEY })),
    [queryClient],
  );

  const { mutate: leer } = useMutation({ mutationFn: marcarNotificacionLeida, ...opciones });
  const { mutateAsync: leerTodas } = useMutation({ mutationFn: marcarTodasLeidas, ...opciones });
  const { mutateAsync: eliminarTodas } = useMutation({ mutationFn: eliminarTodasNotificaciones, ...opciones });
  const { mutate: enviarEliminacion } = useMutation({ mutationKey: CLAVE_ELIMINAR, mutationFn: eliminarNotificacion, ...opciones });

  const idsEliminando = useMutationState({
    filters: { mutationKey: CLAVE_ELIMINAR, status: "pending" },
    select: (mutacion) => mutacion.state.variables as number,
  });

  const eliminar = (id: number) => {
    const yaSeEstaEliminando = queryClient.isMutating({
      mutationKey: CLAVE_ELIMINAR,
      predicate: (mutacion) => mutacion.state.variables === id,
    }) > 0;

    if (!yaSeEstaEliminando) enviarEliminacion(id);
  };

  const abrir = (notificacion: NotificacionType) => {
    if (!notificacion.leida_at) leer(notificacion.id);
    if (!notificacion.url) return;

    setPanelAbierto(false);
    navigate(notificacion.url);
  };

  return {
    notificaciones: data?.notificaciones ?? [],
    noLeidas: data?.no_leidas ?? 0,
    isLoading,
    idsEliminando,
    panel: {
      abierto: panelAbierto,
      cambiar: setPanelAbierto,
    },
    confirmacion: {
      pendiente: accionPendiente,
      pedirLeerTodas: () => setAccionPendiente("leer"),
      pedirEliminarTodas: () => setAccionPendiente("eliminar"),
      cancelar: () => setAccionPendiente(null),
    },
    funciones: {
      abrir,
      eliminar,
      leerTodas: () => leerTodas().catch(() => undefined),
      eliminarTodas: () => eliminarTodas().catch(() => undefined),
    },
  };
};
