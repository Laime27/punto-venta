import { useLayoutEffect, useRef, useState } from "react";

export const useTextoExpandible = (texto: string) => {
  const referencia = useRef<HTMLParagraphElement>(null);
  const [expandido, setExpandido] = useState(false);
  const [esLargo, setEsLargo] = useState(false);

  useLayoutEffect(() => {
    const elemento = referencia.current;
    if (!elemento || expandido) return;

    const medir = () => setEsLargo(elemento.scrollHeight > elemento.clientHeight);
    const observador = new ResizeObserver(medir);

    medir();
    observador.observe(elemento);

    return () => observador.disconnect();
  }, [texto, expandido]);

  return {
    referencia,
    expandido,
    esLargo,
    alternar: () => setExpandido((actual) => !actual),
  };
};
