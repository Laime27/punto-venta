export interface RespuestaPaginada<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface Paginacion {
  page: number;
  totalPages: number;
  setPage: (page: number) => void;
}
