export type TipoNotificacion =
  | "stock_bajo"
  | "stock_por_agotarse"
  | "cuota_vencida"
  | "cuota_por_vencer"
  | "cotizacion_por_vencer"
  | "caja_sin_cerrar";

export interface NotificacionType {
  id: number;
  tipo: TipoNotificacion;
  titulo: string;
  mensaje: string;
  url: string | null;
  created_at: string;
  leida_at: string | null;
}

export interface NotificacionesRespuestaType {
  no_leidas: number;
  notificaciones: NotificacionType[];
}
