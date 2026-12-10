import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useFiltros } from "@/hooks/useFiltros";
import { useListadoPaginado } from "@/hooks/useListadoPaginado";
import { useMutacionConAviso } from "@/hooks/useMutacionConAviso";
import { listarRolesSelect } from "@/features/rol/services/RolService";
import { cambiarEstadoUsuario, listarUsuarios } from "../services/UsuarioService";
import type { FiltrosUsuarioType, UsuarioType } from "../types/UsuarioType";

const CLAVE = "usuarios";
const FILTROS_INICIALES: FiltrosUsuarioType = { search: "", rol_id: null, activo: "todos", per_page: 10 };

export const useUsuarioListar = () => {
  const filtros = useFiltros(FILTROS_INICIALES);
  const [modal, setModal] = useState<{ abierto: boolean; usuario: UsuarioType | null }>({ abierto: false, usuario: null });

  const listado = useListadoPaginado({
    clave: CLAVE,
    filtros: filtros.consulta,
    consultar: listarUsuarios,
  });

  const { data: roles = [] } = useQuery({
    queryKey: ["roles-select"],
    queryFn: listarRolesSelect,
  });

  const cambiarEstado = useMutacionConAviso({
    mutationFn: cambiarEstadoUsuario,
    exito: (usuario) => (usuario.activo ? "Usuario activado" : "Usuario desactivado"),
    error: "No se pudo cambiar el estado del usuario",
    invalidar: [CLAVE],
  });

  return {
    datos: { usuarios: listado.items, total: listado.total, isLoading: listado.isLoading, roles },
    pagination: listado.pagination,
    filtros,
    modal: {
      ...modal,
      abrirNuevo: () => setModal({ abierto: true, usuario: null }),
      abrirEdicion: (usuario: UsuarioType) => setModal({ abierto: true, usuario }),
      cerrar: () => setModal({ abierto: false, usuario: null }),
    },
    estado: { cambiar: cambiarEstado.mutate, cambiando: cambiarEstado.isPending },
  };
};
