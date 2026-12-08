import { useNavigate } from "react-router-dom";
import { OrdenCompraFormulario } from "../components/general/OrdenCompraFormulario";
import { useOrdenCompraCrear } from "../hooks/general/useOrdenCompraCrear";
import { EncabezadoPagina } from "@/components/EncabezadoPagina";

export function OrdenCompraCrearPage() {
  const {
    form,
    detalles,
    enviando,
    funciones
  } = useOrdenCompraCrear();

  const navigate = useNavigate();

  return (
    <div className="p-6 space-y-6">
      <EncabezadoPagina
        titulo="Nueva Orden de Compra"
        descripcion="Complete los datos y agregue los productos a pedir."
        onVolver={() => navigate("/orden-compra")}
      />

      <OrdenCompraFormulario
        form={form}
        detalles={detalles}
        enviando={enviando}
        funciones={funciones}
      />
    </div>
  );
}
