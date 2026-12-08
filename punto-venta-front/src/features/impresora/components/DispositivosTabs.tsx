import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DispositivoTab<T extends string> {
  valor: T;
  etiqueta: string;
  icono: LucideIcon;
}

interface Props<T extends string> {
  tabs: DispositivoTab<T>[];
  activo: T;
  onCambiar: (valor: T) => void;
}

export function DispositivosTabs<T extends string>({ tabs, activo, onCambiar }: Props<T>) {
  return (
    <div role="tablist" className="inline-flex w-full rounded-lg border bg-muted/40 p-1 sm:w-auto">
      {tabs.map(({ valor, etiqueta, icono: Icono }) => {
        const seleccionado = valor === activo;
        return (
          <button
            key={valor}
            type="button"
            role="tab"
            aria-selected={seleccionado}
            onClick={() => onCambiar(valor)}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-2 rounded-md px-4 py-1.5 text-sm font-medium transition-colors sm:flex-none",
              seleccionado
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icono className="h-4 w-4" />
            {etiqueta}
          </button>
        );
      })}
    </div>
  );
}
