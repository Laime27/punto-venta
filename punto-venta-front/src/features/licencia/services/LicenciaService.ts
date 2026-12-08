import { invocarEscritorio } from "@/lib/escritorio";
import type { EstadoLicenciaType } from "../types/LicenciaType";

export const obtenerEstadoLicencia = () => invocarEscritorio<EstadoLicenciaType>("estado_licencia");
