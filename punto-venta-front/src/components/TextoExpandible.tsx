import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface Props {
  texto?: string | null;
  className?: string;
  vacio?: string;
}

export function TextoExpandible({ texto, className, vacio = "—" }: Props) {
  const parrafoRef = useRef<HTMLParagraphElement>(null);
  const [expandido, setExpandido] = useState(false);
  const [desborda, setDesborda] = useState(false);

  useLayoutEffect(() => {
    const parrafo = parrafoRef.current;
    if (!parrafo || expandido) return;

    const medir = () => setDesborda(parrafo.scrollHeight > parrafo.clientHeight + 1);
    medir();

    const observador = new ResizeObserver(medir);
    observador.observe(parrafo);
    return () => observador.disconnect();
  }, [texto, expandido]);

  if (!texto?.trim()) {
    return <span className="text-muted-foreground">{vacio}</span>;
  }

  return (
    <div className={cn("max-w-xs text-left", className)}>
      <p ref={parrafoRef} className={cn("whitespace-pre-line break-words", !expandido && "line-clamp-2")}>
        {texto}
      </p>
      {(desborda || expandido) && (
        <button
          type="button"
          onClick={() => setExpandido((valor) => !valor)}
          className="mt-0.5 text-xs font-medium text-primary hover:underline"
        >
          {expandido ? "Ver menos" : "Ver más"}
        </button>
      )}
    </div>
  );
}
