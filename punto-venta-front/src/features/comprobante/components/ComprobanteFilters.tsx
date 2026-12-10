import { Search, RotateCcw, CheckCircle2, User, CreditCard } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { FiltroPeriodo } from "@/components/FiltroPeriodo";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchableSelect } from "@/components/SearchableSelect";
import { listarSelectCliente } from "@/features/cliente/services/ClienteService";
import type { FiltrosComprobanteType } from "../types/ComprobanteType";
import { ESTADOS_COMPROBANTE, FORMAS_PAGO_COMPROBANTE } from "../lib/opcionesFiltro";

interface Props {
  filtros: {
    valores: FiltrosComprobanteType;
    tieneFiltrosActivos: boolean;
    cambiarFiltros: (nuevos: Partial<FiltrosComprobanteType>) => void;
    limpiarFiltros: () => void;
    clienteInicial: { id: number; nombre: string } | null;
  };
}

export function ComprobanteFilters({ filtros: grupo }: Props) {
  const { valores: filtros, cambiarFiltros: setFiltros, tieneFiltrosActivos, limpiarFiltros, clienteInicial } = grupo;
  const search = filtros.search ?? "";
  const setSearch = (texto: string) => setFiltros({ search: texto });

  return (
    <div className="flex flex-wrap xl:flex-nowrap items-end gap-3">
      <div className="space-y-1.5 w-full sm:w-[210px]">
        <Label className="text-sm font-bold text-foreground flex items-center gap-1.5">
          <Search className="h-4 w-4" />
          Serie y correlativo
        </Label>
        <div className="relative">
          <Input
            type="text"
            placeholder="Ej: B001-001000..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 text-sm font-medium text-foreground pr-8"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-foreground font-bold text-sm"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="space-y-1.5 w-full sm:w-[160px]">
        <Label className="text-sm font-bold text-foreground flex items-center gap-1.5">
          <CheckCircle2 className="h-4 w-4" />
          Estado
        </Label>
        <Select
          value={filtros.estado || "todos"}
          onValueChange={(val) =>
            setFiltros({
              estado: val === "todos" ? "todos" : val,
            })
          }
        >
          <SelectTrigger className="h-10 text-sm font-medium text-foreground">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            {ESTADOS_COMPROBANTE.map((item) => (
              <SelectItem key={item.id} value={item.id} className="text-sm font-medium">
                {item.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5 w-full sm:w-[160px]">
        <Label className="text-sm font-bold text-foreground flex items-center gap-1.5">
          <CreditCard className="h-4 w-4" />
          Forma de Pago
        </Label>
        <Select
          value={filtros.forma_pago || "todos"}
          onValueChange={(val) =>
            setFiltros({
              forma_pago: val === "todos" ? "todos" : val,
            })
          }
        >
          <SelectTrigger className="h-10 text-sm font-medium text-foreground">
            <SelectValue placeholder="Forma de Pago" />
          </SelectTrigger>
          <SelectContent>
            {FORMAS_PAGO_COMPROBANTE.map((item) => (
              <SelectItem key={item.id} value={item.id} className="text-sm font-medium">
                {item.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5 flex-1 min-w-[200px]">
        <Label className="text-sm font-bold text-foreground flex items-center gap-1.5">
          <User className="h-4 w-4" />
          Cliente
        </Label>
        <SearchableSelect
          value={filtros.cliente_id ?? null}
          onChange={(val) => setFiltros({ cliente_id: val })}
          queryKey="select-clientes-comprobantes"
          fetchFn={listarSelectCliente}
          initialOption={clienteInicial}
          placeholder="Todos los clientes"
          searchPlaceholder="Buscar cliente..."
          allowClear
          clearText="Todos los clientes"
        />
      </div>

      <FiltroPeriodo
        fechaInicio={filtros.fecha_inicio ?? ""}
        fechaFin={filtros.fecha_fin ?? ""}
        onCambiar={setFiltros}
      />

      {tieneFiltrosActivos && (
        <div className="shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={limpiarFiltros}
            className="h-10 text-sm font-bold gap-1.5 text-foreground hover:text-foreground"
          >
            <RotateCcw className="h-4 w-4" />
            Limpiar
          </Button>
        </div>
      )}
    </div>
  );
}
