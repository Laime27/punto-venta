import { useNavigate, useParams } from "react-router-dom";
import { useCotizacionActualizar } from "../hooks/general/useCotizacionActualizar";
import { CotizacionFormulario } from "../components/general/CotizacionFormulario";
import { EncabezadoPagina } from "@/components/EncabezadoPagina";

export function CotizacionActualizarPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { form, detalles, enviando, isLoading, clienteInicial, funciones } = useCotizacionActualizar(Number(id));

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[300px]">
        <p className="text-muted-foreground">Cargando cotización...</p>
      </div>
    );
  }

  return (
    <div className="p-6 mx-auto space-y-6">
      <EncabezadoPagina
        titulo="Editar Cotización"
        descripcion="Actualiza los datos de la cotización seleccionada."
        onVolver={() => navigate("/cotizacion")}
      />

      <CotizacionFormulario
        form={form}
        detalles={detalles}
        enviando={enviando}
        isEditMode={true}
        clienteInicial={clienteInicial}
        funciones={funciones}
      />
    </div>
  );
}
