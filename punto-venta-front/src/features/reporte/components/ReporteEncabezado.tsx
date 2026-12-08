import type { ReactNode } from "react";
import { EncabezadoPagina } from "@/components/EncabezadoPagina";
import { ReporteExportarBotones } from "./ReporteExportarBotones";
import type { FormatoExportacion } from "../types/ReporteType";

interface Props {
  titulo: string;
  descripcion: string;
  exportacion: {
    habilitada: boolean;
    exportandoFormato: FormatoExportacion | null;
    exportar: (formato: FormatoExportacion) => void;
  };
  children: ReactNode;
}

export function ReporteEncabezado({ titulo, descripcion, exportacion, children }: Props) {
  return (
    <EncabezadoPagina
      titulo={titulo}
      descripcion={descripcion}
      acciones={
        <ReporteExportarBotones
          habilitada={exportacion.habilitada}
          exportandoFormato={exportacion.exportandoFormato}
          onExportar={exportacion.exportar}
        />
      }
    >
      {children}
    </EncabezadoPagina>
  );
}
