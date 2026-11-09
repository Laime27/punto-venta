import { CheckCircle2, RotateCcw, Search, Users } from "lucide-react";
import { FiltroPeriodo } from "@/components/FiltroPeriodo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SearchableSelect } from "@/components/SearchableSelect";
import { listarSelectCliente } from "@/features/cliente/services/ClienteService";
import type { FiltrosCotizacionType } from "../../types/CotizacionType";

interface Props {
  filtros: {
    valores: FiltrosCotizacionType;
    estados: { id: string; nombre: string }[];
    errorFechas: string | null;
    tieneFiltrosActivos: boolean;
    cambiarFiltros: (nuevos: Partial<FiltrosCotizacionType>) => void;
    limpiarFiltros: () => void;
  };
}

export function CotizacionFilters({ filtros }: Props) {
  const { valores, estados, errorFechas, tieneFiltrosActivos, cambiarFiltros, limpiarFiltros } = filtros;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1.5 w-full sm:w-[200px]">
          <Label className="text-sm font-bold flex items-center gap-1.5">
            <Search className="h-4 w-4" />
            Documento
          </Label>
          <Input
            value={valores.search}
            onChange={(e) => cambiarFiltros({ search: e.target.value })}
            placeholder="Serie o número..."
            className="h-10 text-sm"
          />
        </div>

        <div className="space-y-1.5 w-full sm:w-[180px]">
          <Label className="text-sm font-bold flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4" />
            Estado
          </Label>
          <Select value={valores.estado} onValueChange={(estado) => cambiarFiltros({ estado })}>
            <SelectTrigger className="h-10 text-sm w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {estados.map((estado) => (
                <SelectItem key={estado.id} value={estado.id}>
                  {estado.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5 w-full sm:w-[230px]">
          <Label className="text-sm font-bold flex items-center gap-1.5">
            <Users className="h-4 w-4" />
            Cliente
          </Label>
          <SearchableSelect
            value={valores.cliente_id}
            onChange={(clienteId) => cambiarFiltros({ cliente_id: clienteId })}
            queryKey="selectClientesCotizacion"
            fetchFn={listarSelectCliente}
            placeholder="Todos los clientes"
            searchPlaceholder="Buscar cliente..."
            allowClear
            clearText="Todos los clientes"
          />
        </div>

        <FiltroPeriodo
          fechaInicio={valores.fecha_inicio}
          fechaFin={valores.fecha_fin}
          onCambiar={cambiarFiltros}
          conError={Boolean(errorFechas)}
        />

        {tieneFiltrosActivos && (
          <Button type="button" variant="outline" size="sm" onClick={limpiarFiltros} className="h-10 text-sm font-bold gap-1.5">
            <RotateCcw className="h-4 w-4" />
            Limpiar
          </Button>
        )}
      </div>
      {errorFechas && <p className="text-xs text-destructive">{errorFechas}</p>}
    </div>
  );
}
