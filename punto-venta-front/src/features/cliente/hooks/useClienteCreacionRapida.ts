import { useCreacionRapida } from "@/hooks/useCreacionRapida"
import { crearCliente } from "../services/ClienteService"
import type { ClienteFormData } from "../validations/ClienteValidation"

export const useClienteCreacionRapida = (alCrear: (id: number) => void) =>
  useCreacionRapida<ClienteFormData>({
    crear: crearCliente,
    consultas: ["clientes", "selectClientes"],
    mensajeExito: "Cliente creado correctamente",
    mensajeError: "Error al crear el cliente",
    alCrear: ({ id }) => alCrear(id),
  })
