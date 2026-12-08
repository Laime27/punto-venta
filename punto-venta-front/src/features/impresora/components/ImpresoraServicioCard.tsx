import { CheckCircle2, Download, Loader2, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Props {
  conectado: boolean;
  verificando: boolean;
  cantidadImpresoras: number;
  descargando: boolean;
  onDescargar: () => void;
}

const PASOS = [
  "Descargue el servicio de impresión con el botón de abajo.",
  "Ejecute el archivo descargado e instálelo (solo se hace una vez en esta PC).",
  "Deje el servicio abierto: esta pantalla lo detecta sola en unos segundos.",
];

export function ImpresoraServicioCard({ conectado, verificando, cantidadImpresoras, descargando, onDescargar }: Props) {
  const desconectado = !conectado && !verificando;

  return (
    <Card className={cn("h-full", desconectado && "border-amber-300 dark:border-amber-800")}>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
        <div className="space-y-1.5">
          <CardTitle className="text-base">Servicio de impresión</CardTitle>
          <CardDescription>
            Programa que se instala en esta PC para que el sistema pueda imprimir los tickets directamente.
          </CardDescription>
        </div>
        <EstadoServicio conectado={conectado} verificando={verificando} />
      </CardHeader>

      <CardContent className="space-y-4">
        {desconectado && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
            <div className="mb-3 flex items-center gap-2 font-semibold">
              <WifiOff className="h-4 w-4 shrink-0" />
              No se detecta el servicio de impresión en esta PC
            </div>
            <ol className="space-y-2">
              {PASOS.map((paso, indice) => (
                <li key={paso} className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-200 text-xs font-bold text-amber-900 dark:bg-amber-900 dark:text-amber-100">
                    {indice + 1}
                  </span>
                  <span>{paso}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {conectado && (
          <p className="text-sm text-muted-foreground">
            {cantidadImpresoras > 0
              ? `Se detectaron ${cantidadImpresoras} ${cantidadImpresoras === 1 ? "impresora instalada" : "impresoras instaladas"} en Windows.`
              : "El servicio está conectado, pero Windows no tiene impresoras instaladas."}
          </p>
        )}

        <Button
          type="button"
          variant={desconectado ? "default" : "outline"}
          className="w-full gap-2"
          disabled={descargando}
          onClick={onDescargar}
        >
          {descargando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          {descargando ? "Descargando..." : conectado ? "Descargar de nuevo" : "Descargar servicio de impresión"}
        </Button>
      </CardContent>
    </Card>
  );
}

function EstadoServicio({ conectado, verificando }: { conectado: boolean; verificando: boolean }) {
  if (verificando) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        Verificando...
      </span>
    );
  }

  return conectado ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
      <CheckCircle2 className="h-3.5 w-3.5" />
      Conectado
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-800 dark:text-amber-300">
      <WifiOff className="h-3.5 w-3.5" />
      Sin conexión
    </span>
  );
}
