import { Plus } from "lucide-react";
import { AppPagination } from "@/components/AppPagination";
import {
  Table,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useMetodoPagoHook } from "../hooks/MetodopagoHook";
import { MetodoPagoModal } from "./MetodoPagoModal";
import { MetodoPagoTableBody } from "./MetodoPagoTableBody";
import { Card, CardContent } from "@/components/ui/card";
import { EncabezadoPagina } from "@/components/EncabezadoPagina";

export function MetodoPagoTable() {
  const { data, pagination, modal, cambiarEstado } = useMetodoPagoHook();

  return (
    <div className="space-y-4">
      <EncabezadoPagina
        titulo="Métodos de Pago"
        total={data.total}
        acciones={
          <Button onClick={modal.abrirCrear} className="gap-2">
            <Plus className="h-4 w-4" />
            Nuevo método
          </Button>
        }
      />

      <Card>
        <CardContent className="p-0">
          <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">#</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="w-28 text-center">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <MetodoPagoTableBody
            isLoading={data.isLoading}
            metodosPago={data.metodosPago}
            page={pagination.page}
            onEdit={modal.abrirEditar}
            onToggleEstado={cambiarEstado}
          />
          </Table>

          <div className="p-6">
            <AppPagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={pagination.setPage}
              disabled={data.isLoading}
            />
          </div>
        </CardContent>
      </Card>

      <MetodoPagoModal
        open={modal.modalOpen}
        onClose={modal.cerrarModal}
        onSubmit={modal.onModalSubmit}
        metodoPago={modal.selected}
      />

    </div>
  );
}
