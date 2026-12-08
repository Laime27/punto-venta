import { Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { OrdenCompraFormulario } from "../components/general/OrdenCompraFormulario";
import { useOrdenCompraActualizar } from "../hooks/general/useOrdenCompraActualizar";
import { EncabezadoPagina } from "@/components/EncabezadoPagina";

export function OrdenCompraActualizarPage() {
  const {
    form,
    detalles,
    enviando,
    cargandoOrden,
    proveedorInicial,
    funciones
  } = useOrdenCompraActualizar();

  const navigate = useNavigate();

  if (cargandoOrden) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground font-medium">Cargando orden de compra...</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <EncabezadoPagina
        titulo="Editar Orden de Compra"
        descripcion="Modifique los datos o productos de la orden en estado pendiente."
        onVolver={() => navigate("/orden-compra")}
      />

      <OrdenCompraFormulario
        form={form}
        detalles={detalles}
        enviando={enviando}
        isEditMode={true}
        proveedorInicial={proveedorInicial}
        funciones={funciones}
      />
    </div>
  );
}
