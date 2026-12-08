import { useState } from "react";
import { ExternalLink, Lightbulb, ScanBarcode, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { abrirEnNavegador } from "@/lib/escritorio";

const PAGINA_DESCARGA = "https://barcodetopc.com/download/";

const PASOS = [
  {
    titulo: "Instale el programa en esta PC",
    detalle: "Descárguelo desde la página oficial de Barcode to PC con el botón de abajo.",
  },
  {
    titulo: "Instale la app en el celular",
    detalle: 'Busque "Barcode to PC" en Play Store o App Store.',
  },
  {
    titulo: "Conecte el celular con la PC",
    detalle: "Ambos deben estar en la misma red WiFi. Abra la app y elija esta PC, o escanee el código QR que muestra el programa.",
  },
  {
    titulo: "Revise que envíe Enter",
    detalle: 'En el programa de la PC, el formato de salida debe ser "código + Enter" (viene así por defecto).',
  },
  {
    titulo: "Escanee desde la caja",
    detalle: "Abra la pantalla de ventas y escanee: el producto se agrega solo al carrito.",
  },
];

export function LectorCelularCard() {
  const [abriendo, setAbriendo] = useState(false);

  const abrirDescarga = async () => {
    setAbriendo(true);
    try {
      await abrirEnNavegador(PAGINA_DESCARGA);
    } catch {
      toast.error("No se pudo abrir el navegador", { description: `Ingrese manualmente a ${PAGINA_DESCARGA}` });
    } finally {
      setAbriendo(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
        <div className="space-y-1.5">
          <CardTitle className="flex items-center gap-2 text-base">
            <ScanBarcode className="h-5 w-5 text-primary" />
            Lector de códigos de barras
          </CardTitle>
          <CardDescription>
            Si tiene un lector USB, conéctelo y listo: no necesita configurar nada. Si no tiene, puede usar su celular como lector.
          </CardDescription>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <Smartphone className="h-3.5 w-3.5" />
          Usar el celular
        </span>
      </CardHeader>

      <CardContent className="space-y-4">
        <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {PASOS.map((paso, indice) => (
            <li key={paso.titulo} className="flex gap-2.5 rounded-lg border bg-muted/30 p-3 text-sm">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {indice + 1}
              </span>
              <div className="space-y-1">
                <p className="font-semibold leading-tight">{paso.titulo}</p>
                <p className="text-muted-foreground">{paso.detalle}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2 text-xs text-muted-foreground">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            Si vende mucho, un lector USB es más rápido y no depende del WiFi.
          </p>
          <Button type="button" variant="outline" className="gap-2 sm:w-auto" disabled={abriendo} onClick={abrirDescarga}>
            <ExternalLink className="h-4 w-4" />
            Ir a la página de descarga
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
