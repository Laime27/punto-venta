import { useConfirmDialog } from "@/hooks/useConfirmDialog"
import { Plus, Search } from "lucide-react"
import { AppPagination } from "@/components/AppPagination"
import { ConfirmDialog } from "@/components/ConfirmDialog"
import {
  Table,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useClienteHook } from "../hooks/ClienteHook"
import { ClienteModal } from "./ClienteModal"
import { ClienteTableBody } from "./ClienteTableBody"
import { Puede } from "@/features/auth/components/Puede"
import { EncabezadoPagina } from "@/components/EncabezadoPagina"
import { AccionesExcel } from "@/components/importacion/AccionesExcel"
import { ImportacionModal } from "@/components/importacion/ImportacionModal"
import { useClienteExcel } from "../hooks/useClienteExcel"

export function ClienteTable() {
  const { data, pagination, modal, eliminar, searchTerm, setSearchTerm } = useClienteHook()
  const confirm = useConfirmDialog()
  const { importacion, exportacion } = useClienteExcel()

  return (
    <div className="space-y-4">
      <EncabezadoPagina
        titulo="Clientes"
        total={data.total}
        acciones={
          <>
            <AccionesExcel
              permisoImportar="cliente.importar"
              permisoExportar="cliente.exportar"
              exportando={exportacion.exportando}
              onImportar={importacion.funciones.abrirModal}
              onExportar={exportacion.exportar}
            />
            <Puede permiso="cliente.crear">
              <Button onClick={modal.abrirCrear} className="gap-2">
                <Plus className="h-4 w-4" />
                Nuevo cliente
              </Button>
            </Puede>
          </>
        }
      />

      <Card>
        <CardContent className="p-0">
          <div className="p-6 flex items-center justify-end">
            <div className="relative w-full sm:w-[300px]">
              <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Buscar cliente..."
                className="pl-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="border-t">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">#</TableHead>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Contacto</TableHead>
                  <TableHead>Dirección</TableHead>
                  <TableHead className="w-28 text-center">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <ClienteTableBody
                isLoading={data.isLoading}
                clientes={data.clientes}
                page={pagination.page}
                onEdit={modal.abrirEditar}
                onDelete={confirm.abrir}
              />
            </Table>
          </div>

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

      <ClienteModal
        open={modal.modalOpen}
        onClose={modal.cerrarModal}
        onSubmit={modal.onModalSubmit}
        cliente={modal.selected}
      />

      <ConfirmDialog
        open={confirm.abierto}
        onClose={confirm.cerrar}
        onConfirm={() => eliminar(confirm.idSeleccionado!)}
        title="¿Eliminar cliente?"
      />
      <ImportacionModal importacion={importacion} />
    </div>
  )
}
