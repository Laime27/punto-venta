import { Loader2 } from "lucide-react";
import { SinAcceso } from "@/features/auth/components/SinAcceso";
import { useRolFormulario } from "../hooks/useRolFormulario";
import { RolFormulario } from "../components/RolFormulario";
import { EncabezadoPagina } from "@/components/EncabezadoPagina";

export function RolFormPage() {
  const { form, grupos, esEdicion, esAdministrador, cargando, guardando, seleccion, funciones } = useRolFormulario();

  if (cargando) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (esAdministrador) return <SinAcceso />;

  return (
    <div className="p-6 space-y-6">
      <EncabezadoPagina
        titulo={esEdicion ? "Editar rol" : "Nuevo rol"}
        descripcion="Marca un grupo completo o elige permisos individuales."
        onVolver={funciones.cancelar}
      />

      <RolFormulario
        form={form}
        grupos={grupos}
        guardando={guardando}
        esEdicion={esEdicion}
        seleccion={seleccion}
        onSubmit={funciones.onSubmit}
        onCancelar={funciones.cancelar}
      />
    </div>
  );
}
