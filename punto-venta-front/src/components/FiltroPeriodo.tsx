import { Calendar, CalendarRange } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFechaHoyEmpresa } from "@/features/empresa/hooks/useFechaHoyEmpresa";
import {
  PERIODOS,
  calcularRangoPeriodo,
  obtenerPeriodoActivo,
  type PeriodoId,
  type RangoFechas,
} from "@/lib/periodos";
import { cn } from "@/lib/utils";

interface Props {
  fechaInicio?: string;
  fechaFin?: string;
  onCambiar: (rango: Partial<RangoFechas>) => void;
  conError?: boolean;
}

const ESTILO_ETIQUETA = "text-sm font-bold text-foreground flex items-center gap-1.5";

export function FiltroPeriodo({ fechaInicio = "", fechaFin = "", onCambiar, conError = false }: Props) {
  const fechaHoy = useFechaHoyEmpresa();
  const periodoActivo = obtenerPeriodoActivo(fechaInicio, fechaFin, fechaHoy);

  return (
    <>
      <div className="space-y-1.5 w-full sm:w-[170px]">
        <Label className={ESTILO_ETIQUETA}>
          <CalendarRange className="h-4 w-4" />
          Periodo
        </Label>
        <Select
          value={periodoActivo ?? ""}
          onValueChange={(periodo) => onCambiar(calcularRangoPeriodo(periodo as PeriodoId, fechaHoy))}
        >
          <SelectTrigger className="h-10 text-sm w-full">
            <SelectValue placeholder="Personalizado" />
          </SelectTrigger>
          <SelectContent>
            {PERIODOS.map((periodo) => (
              <SelectItem key={periodo.id} value={periodo.id}>
                {periodo.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5 w-full sm:w-[160px]">
        <Label className={ESTILO_ETIQUETA}>
          <Calendar className="h-4 w-4" />
          Desde
        </Label>
        <Input
          type="date"
          value={fechaInicio}
          onChange={(evento) => onCambiar({ fecha_inicio: evento.target.value })}
          className="h-10 text-sm"
        />
      </div>

      <div className="space-y-1.5 w-full sm:w-[160px]">
        <Label className={ESTILO_ETIQUETA}>
          <Calendar className="h-4 w-4" />
          Hasta
        </Label>
        <Input
          type="date"
          value={fechaFin}
          onChange={(evento) => onCambiar({ fecha_fin: evento.target.value })}
          className={cn("h-10 text-sm", conError && "border-destructive")}
        />
      </div>
    </>
  );
}
