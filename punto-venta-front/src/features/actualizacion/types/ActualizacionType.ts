export interface DatosActualizacionType {
  version: string;
  notas: string | null;
}

export interface ProgresoDescargaType {
  descargado: number;
  total: number | null;
}
