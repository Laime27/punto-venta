import { useCreacionRapida } from "@/hooks/useCreacionRapida"
import { crearProveedor } from "../services/ProveedorService"
import type { ProveedorFormData } from "../validations/ProveedorValidation"

export const useProveedorCreacionRapida = (alCrear: (id: number) => void) =>
  useCreacionRapida<ProveedorFormData>({
    crear: crearProveedor,
    consultas: ["proveedores", "proveedores-select-search", "selectProveedores"],
    mensajeExito: "Proveedor creado correctamente",
    mensajeError: "Error al crear el proveedor",
    alCrear: ({ id }) => alCrear(id),
  })
