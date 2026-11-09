import type { InternalAxiosRequestConfig } from "axios";
import axios from "@/lib/axiosConfig";
import type { NotificacionesRespuestaType } from "../types/NotificacionType";

const BASE = "/notificacion";
const RUTAS_QUE_NO_AFECTAN_ALERTAS = /notificacion|auth/;

const modificaDatos = ({ method, url }: InternalAxiosRequestConfig) =>
  method !== "get" && !RUTAS_QUE_NO_AFECTAN_ALERTAS.test(url ?? "");

export const alModificarDatos = (alCambiar: () => void) => {
  const interceptor = axios.interceptors.response.use((respuesta) => {
    if (modificaDatos(respuesta.config)) alCambiar();
    return respuesta;
  });

  return () => axios.interceptors.response.eject(interceptor);
};

export const sincronizarNotificaciones = async () => {
  await axios.post(`${BASE}/sincronizar`);
};

export const listarNotificaciones = async (): Promise<NotificacionesRespuestaType> => {
  const { data } = await axios.get<NotificacionesRespuestaType>(BASE);
  return data;
};

export const marcarNotificacionLeida = async (id: number) => {
  await axios.patch(`${BASE}/${id}/leer`);
};

export const marcarTodasLeidas = async () => {
  await axios.post(`${BASE}/leer-todas`);
};

export const eliminarTodasNotificaciones = async () => {
  await axios.post(`${BASE}/eliminar-todas`);
};

export const eliminarNotificacion = async (id: number) => {
  await axios.delete(`${BASE}/${id}`);
};
