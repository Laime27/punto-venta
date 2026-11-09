import { useCallback, useEffect, useRef, useState } from "react";

const MARGEN_FINAL = 8;
const DESPLAZAMIENTO = 160;

export const useIndicadorScroll = (contenido: unknown) => {
  const contenedorRef = useRef<HTMLDivElement>(null);
  const [hayMasAbajo, setHayMasAbajo] = useState(false);

  const actualizar = useCallback(() => {
    const contenedor = contenedorRef.current;
    if (!contenedor) return;
    setHayMasAbajo(contenedor.scrollHeight - contenedor.scrollTop - contenedor.clientHeight > MARGEN_FINAL);
  }, []);

  useEffect(() => {
    const contenedor = contenedorRef.current;
    if (!contenedor) return;

    const observador = new ResizeObserver(actualizar);
    observador.observe(contenedor);
    contenedor.addEventListener("scroll", actualizar, { passive: true });

    return () => {
      observador.disconnect();
      contenedor.removeEventListener("scroll", actualizar);
    };
  }, [actualizar]);

  useEffect(actualizar, [contenido, actualizar]);

  const bajar = () => contenedorRef.current?.scrollBy({ top: DESPLAZAMIENTO, behavior: "smooth" });

  return { contenedorRef, hayMasAbajo, bajar };
};
