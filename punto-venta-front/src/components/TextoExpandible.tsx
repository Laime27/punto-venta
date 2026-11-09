import { ChevronDown } from "lucide-react";
import { useTextoExpandible } from "@/hooks/useTextoExpandible";
import { cn } from "@/lib/utils";

interface Props {
  texto: string;
  className?: string;
}

export function TextoExpandible({ texto, className }: Props) {
  const { referencia, expandido, esLargo, alternar } = useTextoExpandible(texto);

  return (
    <div className={cn("whitespace-normal", className)}>
      <p ref={referencia} className={cn("break-words", !expandido && "line-clamp-2")}>
        {texto}
      </p>
      {esLargo && (
        <button
          type="button"
          onClick={alternar}
          className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", expandido && "rotate-180")} />
          {expandido ? "Ver menos" : "Ver más"}
        </button>
      )}
    </div>
  );
}
