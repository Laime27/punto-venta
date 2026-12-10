export interface Empresa {
  id: number;
  nombre: string;
  ruc: string | null;
  telefono: string | null;
  email: string | null;
  direccion: string | null;
  logo: string | null;
  moneda_simbolo: string;
  timezone: string;
}

export interface EmpresaValidacionError {
  message: string;
  errors?: Record<string, string[]>;
}

export interface ZonaHorariaOpcion {
  value: string;
  label: string;
  offset: number;
}
