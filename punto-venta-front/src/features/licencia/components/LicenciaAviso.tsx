import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { usePermisos } from "@/features/auth/hooks/usePermisos";
import { useLicencia } from "../hooks/useLicencia";

export function LicenciaAviso() {
  const { enPrueba, tiempoRestante } = useLicencia();
  const { puede } = usePermisos();
  const navigate = useNavigate();

  if (!enPrueba) return null;

  const insignia = (
    <Badge variant="outline" className="border-amber-500 text-amber-600 dark:text-amber-400">
      Versión de prueba · quedan {tiempoRestante}
    </Badge>
  );

  if (!puede("configuracion.acerca_de")) return <div className="hidden sm:block">{insignia}</div>;

  return (
    <button type="button" onClick={() => navigate("/acerca-de")} className="hidden cursor-pointer sm:block">
      {insignia}
    </button>
  );
}
