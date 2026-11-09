export type PeriodoId = "hoy" | "ayer" | "7dias" | "semana" | "mes" | "mes-anterior" | "anio";

export interface RangoFechas {
  fecha_inicio: string;
  fecha_fin: string;
}

export const PERIODOS: { id: PeriodoId; nombre: string }[] = [
  { id: "hoy", nombre: "Hoy" },
  { id: "ayer", nombre: "Ayer" },
  { id: "7dias", nombre: "Últimos 7 días" },
  { id: "semana", nombre: "Esta semana" },
  { id: "mes", nombre: "Este mes" },
  { id: "mes-anterior", nombre: "Mes anterior" },
  { id: "anio", nombre: "Este año" },
];

const FORMATO_ISO = "en-CA";
const DIAS_POR_SEMANA = 7;

const aFechaIso = (fecha: Date) => fecha.toLocaleDateString(FORMATO_ISO);

const desdeFechaIso = (fechaIso: string) => {
  const [anio, mes, dia] = fechaIso.split("-").map(Number);
  return new Date(anio, mes - 1, dia);
};

export const calcularRangoPeriodo = (periodo: PeriodoId, fechaHoy = aFechaIso(new Date())): RangoFechas => {
  const hoy = desdeFechaIso(fechaHoy);
  const anio = hoy.getFullYear();
  const mes = hoy.getMonth();
  const dia = hoy.getDate();
  const ayer = new Date(anio, mes, dia - 1);
  const diasDesdeLunes = (hoy.getDay() + DIAS_POR_SEMANA - 1) % DIAS_POR_SEMANA;

  const rangos: Record<PeriodoId, [Date, Date]> = {
    hoy: [hoy, hoy],
    ayer: [ayer, ayer],
    "7dias": [new Date(anio, mes, dia - (DIAS_POR_SEMANA - 1)), hoy],
    semana: [new Date(anio, mes, dia - diasDesdeLunes), hoy],
    mes: [new Date(anio, mes, 1), hoy],
    "mes-anterior": [new Date(anio, mes - 1, 1), new Date(anio, mes, 0)],
    anio: [new Date(anio, 0, 1), hoy],
  };

  const [inicio, fin] = rangos[periodo];
  return { fecha_inicio: aFechaIso(inicio), fecha_fin: aFechaIso(fin) };
};

export const obtenerPeriodoActivo = (fechaInicio: string, fechaFin: string, fechaHoy: string) =>
  PERIODOS.find(({ id }) => {
    const rango = calcularRangoPeriodo(id, fechaHoy);
    return rango.fecha_inicio === fechaInicio && rango.fecha_fin === fechaFin;
  })?.id;
