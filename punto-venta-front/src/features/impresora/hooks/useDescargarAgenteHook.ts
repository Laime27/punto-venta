import { useState } from "react";
import { toast } from "sonner";
import { descargarArchivo } from "@/lib/utils";
import { ARCHIVO_INSTALADOR_AGENTE, obtenerInstaladorAgente } from "../services/AgenteImpresionService";

export const useDescargarAgenteHook = () => {
  const [descargando, setDescargando] = useState(false);

  const descargar = async () => {
    setDescargando(true);
    try {
      await descargarArchivo(await obtenerInstaladorAgente(), ARCHIVO_INSTALADOR_AGENTE);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo descargar el servicio de impresión");
    } finally {
      setDescargando(false);
    }
  };

  return { descargar, descargando };
};
