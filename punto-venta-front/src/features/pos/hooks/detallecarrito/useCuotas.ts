import { useState } from "react";
import { type CuotaType } from "../../types/PosType";
import { esNumeroDecimalValido } from "@/lib/utils";

export const fechaHoy = () => {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");
  return `${hoy.getFullYear()}-${mes}-${dia}`;
};

const redondear = (valor: number) => Math.round(valor * 100) / 100;

const montoSugerido = (monto: number) => (monto > 0 ? redondear(monto).toFixed(2) : "");

export function useCuotas() {
  const [cuotas, setCuotas] = useState<CuotaType[]>([]);

  const totalCuotas = redondear(cuotas.reduce((suma, cuota) => suma + (Number(cuota.monto) || 0), 0));

  const iniciar = (porPagar: number) => {
    setCuotas((actuales) => (actuales.length > 0 ? actuales : [{ fecha: fechaHoy(), monto: montoSugerido(porPagar) }]));
  };

  const agregarCuota = (porPagar: number) => {
    setCuotas([...cuotas, { fecha: fechaHoy(), monto: montoSugerido(porPagar - totalCuotas) }]);
  };

  const eliminarCuota = (index: number) => {
    setCuotas(cuotas.filter((_, i) => i !== index));
  };

  const actualizarCuota = (index: number, field: string, value: string) => {
    if (field === 'monto' && !esNumeroDecimalValido(value)) {
      return;
    }
    const newCuotas = [...cuotas];
    newCuotas[index] = { ...newCuotas[index], [field]: value };
    setCuotas(newCuotas);
  };

  const completarUltimaCuota = (porPagar: number) => {
    if (cuotas.length === 0) return;
    const ultima = cuotas.length - 1;
    const nuevoMonto = (Number(cuotas[ultima].monto) || 0) + porPagar - totalCuotas;
    actualizarCuota(ultima, "monto", montoSugerido(nuevoMonto));
  };

  const reiniciar = () => {
    setCuotas([]);
  };

  return { cuotas, totalCuotas, iniciar, agregarCuota, eliminarCuota, actualizarCuota, completarUltimaCuota, reiniciar };
}
