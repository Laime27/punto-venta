import { useCreacionRapida } from "@/hooks/useCreacionRapida"
import { crearCategoria } from "../services/CategoriaService"

export const useCategoriaCreacionRapida = (alCrear: (id: number) => void) =>
  useCreacionRapida<string>({
    crear: crearCategoria,
    consultas: ["categorias", "categorias-select-search"],
    mensajeExito: "Categoría creada correctamente",
    mensajeError: "Error al crear la categoría",
    alCrear: ({ id }) => alCrear(id),
  })
