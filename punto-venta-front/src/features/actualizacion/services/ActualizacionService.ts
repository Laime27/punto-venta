import { crearCanalEscritorio, invocarEscritorio } from "@/lib/escritorio";
import type { DatosActualizacionType, ProgresoDescargaType } from "../types/ActualizacionType";

export const buscarActualizacion = () =>
  invocarEscritorio<DatosActualizacionType | null>("buscar_actualizacion");

export const instalarActualizacion = (alProgresar: (progreso: ProgresoDescargaType) => void) =>
  invocarEscritorio<void>("instalar_actualizacion", { alProgresar: crearCanalEscritorio(alProgresar) });
