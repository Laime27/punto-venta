import { useMutacionConAviso } from "@/hooks/useMutacionConAviso";
import { crearCliente, actualizarCliente, eliminarCliente } from "../services/ClienteService";
import type { ClienteType } from "../types/ClienteType";
import type { ClienteFormData } from "../validations/ClienteValidation";

const CLAVE = "clientes";

interface OpcionesMutacion {
  onSuccess?: (cliente: ClienteType) => void;
}

export const useCreateClienteMutation = (opciones?: OpcionesMutacion) =>
  useMutacionConAviso({
    mutationFn: (datos: ClienteFormData) => crearCliente(datos),
    exito: "Cliente creado correctamente",
    error: "Error al crear el cliente",
    invalidar: [CLAVE],
    onSuccess: opciones?.onSuccess,
  });

export const useUpdateClienteMutation = (opciones?: OpcionesMutacion) =>
  useMutacionConAviso({
    mutationFn: ({ id, data }: { id: number; data: ClienteFormData }) => actualizarCliente(id, data),
    exito: "Cliente actualizado correctamente",
    error: "Error al actualizar el cliente",
    invalidar: [CLAVE],
    onSuccess: opciones?.onSuccess,
  });

export const useDeleteClienteMutation = (opciones?: { onSuccess?: () => void }) =>
  useMutacionConAviso({
    mutationFn: (id: number) => eliminarCliente(id),
    exito: "Cliente eliminado correctamente",
    error: "Error al eliminar el cliente",
    invalidar: [CLAVE],
    onSuccess: opciones?.onSuccess,
  });
