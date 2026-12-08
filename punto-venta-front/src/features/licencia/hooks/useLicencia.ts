import { useQuery } from "@tanstack/react-query";
import { esEscritorio } from "@/lib/escritorio";
import { obtenerEstadoLicencia } from "../services/LicenciaService";

const UN_MINUTO = 60_000;
const SEGUNDOS_POR_HORA = 3600;
const SEGUNDOS_POR_DIA = 86_400;

export const formatearTiempoRestante = (segundos: number) => {
  const dias = Math.floor(segundos / SEGUNDOS_POR_DIA);
  const horas = Math.floor((segundos % SEGUNDOS_POR_DIA) / SEGUNDOS_POR_HORA);
  const minutos = Math.floor((segundos % SEGUNDOS_POR_HORA) / 60);

  if (dias > 0) return `${dias} d ${horas} h`;
  if (horas > 0) return `${horas} h ${minutos} min`;
  return `${Math.max(minutos, 1)} min`;
};

export const useLicencia = () => {
  const { data } = useQuery({
    queryKey: ["licencia"],
    queryFn: obtenerEstadoLicencia,
    enabled: esEscritorio(),
    refetchInterval: UN_MINUTO,
  });

  const enPrueba = data !== undefined && !data.activada;

  return {
    activada: data?.activada ?? false,
    enPrueba,
    tiempoRestante: enPrueba ? formatearTiempoRestante(data.segundosRestantes) : null,
  };
};
