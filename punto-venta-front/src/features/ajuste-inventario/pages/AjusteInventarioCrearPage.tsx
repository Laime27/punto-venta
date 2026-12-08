import { evitarEnvioConEnter } from "@/lib/utils";
import { useAjusteInventarioCrear } from "../hooks/crear/useAjusteInventarioCrear";
import { AjusteInventarioDetalles } from "../components/crear/AjusteInventarioDetalles";
import { AjusteInventarioDatosGenerales } from "../components/crear/AjusteInventarioDatosGenerales";
import { EncabezadoPagina } from "@/components/EncabezadoPagina";

export function AjusteInventarioCrearPage() {
  const { form, fields, tipoSeleccionado, resumen, enviando, funciones } = useAjusteInventarioCrear();

  return (
    <div className="p-6 space-y-6">
      <EncabezadoPagina
        titulo="Nuevo Ajuste de Inventario"
        descripcion="Elige el tipo de ajuste y agrega los productos. El stock se actualiza al registrar."
        onVolver={funciones.cancelar}
      />

      <form onSubmit={funciones.onSubmit} onKeyDown={evitarEnvioConEnter}>
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6 items-start">
          <AjusteInventarioDetalles
            form={form}
            fields={fields}
            tipoSeleccionado={tipoSeleccionado}
            onAgregar={funciones.agregarProducto}
            onEliminar={funciones.eliminarDetalle}
          />
          <AjusteInventarioDatosGenerales
            form={form}
            resumen={resumen}
            enviando={enviando}
            onCancelar={funciones.cancelar}
          />
        </div>
      </form>
    </div>
  );
}
