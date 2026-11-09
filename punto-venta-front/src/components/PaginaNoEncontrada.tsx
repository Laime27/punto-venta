import { SearchX } from "lucide-react";
import { EstadoPagina } from "./EstadoPagina";

export function PaginaNoEncontrada() {
  return (
    <EstadoPagina
      icono={SearchX}
      titulo="Página no encontrada"
      descripcion="La dirección que ingresaste no existe o fue movida."
    />
  );
}
