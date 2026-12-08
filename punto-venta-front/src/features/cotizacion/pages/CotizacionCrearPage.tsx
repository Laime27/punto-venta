import { useNavigate } from "react-router-dom";
import { useCotizacionCrear } from "../hooks/general/useCotizacionCrear";
import { CotizacionFormulario } from "../components/general/CotizacionFormulario";
import { EncabezadoPagina } from "@/components/EncabezadoPagina";

export function CotizacionCrearPage() {
  const { form, detalles, enviando, funciones } = useCotizacionCrear();
  const navigate = useNavigate();

  return (
    <div className="p-6 mx-auto space-y-6">
      <EncabezadoPagina
        titulo="Nueva Cotización"
        descripcion="Crea una nueva cotización para enviarla a un cliente."
        onVolver={() => navigate("/cotizacion")}
      />

      <CotizacionFormulario
        form={form}
        detalles={detalles}
        enviando={enviando}
        funciones={funciones}
      />
    </div>
  );
}
