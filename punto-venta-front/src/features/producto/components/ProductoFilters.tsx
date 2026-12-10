import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SearchableSelect } from "@/components/SearchableSelect"
import { listarSelectCategoria } from "@/features/categoria/services/CategoriaService"
import type { FiltrosProductosType } from "../types/ProductoType"

interface ProductoFiltersProps {
  filtros: {
    valores: FiltrosProductosType
    cambiarFiltros: (nuevos: Partial<FiltrosProductosType>) => void
  }
}

export function ProductoFilters({ filtros: { valores, cambiarFiltros } }: ProductoFiltersProps) {

  return (
    <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
      <div className="flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row">
        <div className="w-full sm:w-[240px]">
          <SearchableSelect
            value={valores.categoria_id || null}
            onChange={(val) => cambiarFiltros({ categoria_id: val ? Number(val) : null })}
            queryKey="categorias-select-search-filters"
            fetchFn={listarSelectCategoria}
            placeholder="Todas las Categorías"
            searchPlaceholder="Buscar categoría..."
            allowClear={true}
            clearText="Todas las Categorías"
          />
        </div>

        <div className="w-full sm:w-[160px]">
          <Select
            value={valores.disponibilidad !== undefined ? valores.disponibilidad.toString() : "todos"}
            onValueChange={(val) =>
              cambiarFiltros({ disponibilidad: val === "todos" ? undefined : val === "1" ? 1 : 0 })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Disponibilidad" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              <SelectItem value="1">Disponible</SelectItem>
              <SelectItem value="0">No Disponible</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="w-full sm:w-[160px]">
          <Select
            value={valores.stock || "todos"}
            onValueChange={(val) => cambiarFiltros({ stock: val as FiltrosProductosType["stock"] })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Stock" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Stock: Todos</SelectItem>
              <SelectItem value="stock_bajo">Stock Bajo</SelectItem>
              <SelectItem value="stock_normal">Stock Normal</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="relative w-full sm:w-[300px]">
        <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Buscar producto..."
          className="pl-9"
          value={valores.search ?? ""}
          onChange={(e) => cambiarFiltros({ search: e.target.value })}
        />
      </div>
    </div>
  )
}
