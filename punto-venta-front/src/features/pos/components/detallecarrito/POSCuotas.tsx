import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlertCircle, CheckCircle2, Plus, Trash2 } from "lucide-react";
import { cn, formatearMoneda } from "@/lib/utils";
import { useMonedaHook } from "@/features/empresa/hooks/useMonedaHook";
import { fechaHoy, useCuotas } from "../../hooks/detallecarrito/useCuotas";

interface Props {
  cuotasHook: ReturnType<typeof useCuotas>;
  porPagar: number;
}

export function POSCuotas({ cuotasHook, porPagar }: Props) {
  const { simbolo } = useMonedaHook();
  const { cuotas, totalCuotas, agregarCuota, eliminarCuota, actualizarCuota, completarUltimaCuota } = cuotasHook;

  const diferencia = Math.round((porPagar - totalCuotas) * 100) / 100;
  const completo = Math.abs(diferencia) < 0.01;
  const falta = diferencia > 0;

  return (
    <div className="space-y-3 pt-2">
      <div className="flex justify-between items-center">
        <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
          CUOTAS DE PAGO
        </div>
        <Button variant="outline" size="sm" onClick={() => agregarCuota(porPagar)} className="h-7 text-xs border-muted">
          <Plus className="h-3 w-3 mr-1" />
          Agregar Cuota
        </Button>
      </div>

      <div className="space-y-2">
        {cuotas.length > 0 && (
          <div className="flex gap-2 px-1 text-[11px] font-semibold uppercase text-muted-foreground">
            <span className="flex-1">Fecha de pago</span>
            <span className="flex-1">Monto ({simbolo})</span>
            <span className="w-9 shrink-0" />
          </div>
        )}

        {cuotas.map((cuota, index) => (
          <div key={index} className="flex gap-2 items-center">
            <Input
              type="date"
              value={cuota.fecha}
              min={fechaHoy()}
              onChange={(e) => actualizarCuota(index, 'fecha', e.target.value)}
              className="h-9 bg-muted/30 border-muted text-sm flex-1"
            />
            <Input
              type="text"
              inputMode="decimal"
              placeholder="Monto"
              value={cuota.monto}
              onFocus={(e) => e.target.select()}
              onChange={(e) => actualizarCuota(index, 'monto', e.target.value)}
              className={cn(
                "h-9 bg-muted/30 border-muted text-sm flex-1",
                !(Number(cuota.monto) > 0) && "border-amber-400"
              )}
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => eliminarCuota(index)}
              title="Quitar cuota"
              className="h-9 w-9 text-muted-foreground hover:text-destructive shrink-0"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        {cuotas.length === 0 && (
          <div className="text-xs text-muted-foreground text-center py-4 border border-dashed rounded-md">
            No hay cuotas programadas
          </div>
        )}
      </div>

      <div
        className={cn(
          "rounded-lg border px-3 py-2.5 text-xs",
          completo
            ? "border-emerald-300 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
            : "border-amber-300 bg-amber-500/10 text-amber-800 dark:text-amber-300"
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span>Por pagar en cuotas</span>
          <span className="font-semibold tabular-nums">{simbolo} {formatearMoneda(porPagar)}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span>Asignado en cuotas</span>
          <span className="font-semibold tabular-nums">{simbolo} {formatearMoneda(totalCuotas)}</span>
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-current/20 pt-1.5 text-sm font-bold">
          <span className="flex items-center gap-1.5">
            {completo ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
            {completo ? "Cuotas completas" : falta ? "Falta asignar" : "Te pasaste por"}
          </span>
          {!completo && <span className="tabular-nums">{simbolo} {formatearMoneda(Math.abs(diferencia))}</span>}
        </div>
        {!completo && cuotas.length > 0 && (
          <button
            type="button"
            onClick={() => completarUltimaCuota(porPagar)}
            className="mt-1.5 text-xs font-semibold underline underline-offset-2 hover:opacity-80"
          >
            {falta
              ? `Sumar ${simbolo} ${formatearMoneda(diferencia)} a la última cuota`
              : `Restar ${simbolo} ${formatearMoneda(-diferencia)} de la última cuota`}
          </button>
        )}
      </div>
    </div>
  );
}
