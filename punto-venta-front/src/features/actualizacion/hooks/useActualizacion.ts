import { useEffect, useState } from "react";
import { toast } from "sonner";
import { esEscritorio } from "@/lib/escritorio";
import { buscarActualizacion, instalarActualizacion } from "../services/ActualizacionService";
import type { DatosActualizacionType, ProgresoDescargaType } from "../types/ActualizacionType";

export const useActualizacion = () => {
  const [actualizacion, setActualizacion] = useState<DatosActualizacionType | null>(null);
  const [instalando, setInstalando] = useState(false);
  const [progreso, setProgreso] = useState<ProgresoDescargaType | null>(null);

  useEffect(() => {
    if (!esEscritorio()) return;

    buscarActualizacion()
      .then(setActualizacion)
      .catch(() => setActualizacion(null));
  }, []);

  const instalar = async () => {
    setInstalando(true);
    try {
      await instalarActualizacion(setProgreso);
    } catch (error) {
      toast.error(`No se pudo actualizar: ${error}`);
      setInstalando(false);
    }
  };

  const porcentaje = progreso?.total ? Math.round((progreso.descargado / progreso.total) * 100) : null;

  return {
    actualizacion,
    instalando,
    porcentaje,
    instalar,
    posponer: () => setActualizacion(null),
  };
};
