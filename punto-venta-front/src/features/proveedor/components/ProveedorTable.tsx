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
import { useProveedorHook } from "../hooks/ProveedorHook"
import { ProveedorModal } from "./ProveedorModal"
import { ProveedorTableBody } from "./ProveedorTableBody"
import { Puede } from "@/features/auth/components/Puede"
import { EncabezadoPagina } from "@/components/EncabezadoPagina"
import { AccionesExcel } from "@/components/importacion/AccionesExcel"
import { ImportacionModal } from "@/components/importacion/ImportacionModal"
import { useProveedorExcel } from "../hooks/useProveedorExcel"

export function ProveedorTable() {
  const { data, pagination, modal, eliminar, searchTerm, setSearchTerm } = useProveedorHook()
  const confirm = useConfirmDialog()
  const { importacion, exportacion } = useProveedorExcel()

  return (
    <div className="space-y-4">
      <EncabezadoPagina
        titulo="Proveedores"
        total={data.total}
        acciones={
          <>
            <AccionesExcel
              permisoImportar="proveedor.importar"
              permisoExportar="proveedor.exportar"
              exportando={exportacion.exportando}
              onImportar={importacion.funciones.abrirModal}
              onExportar={exportacion.exportar}
            />
            <Puede permiso="proveedor.crear">
              <Button onClick={modal.abrirCrear} className="gap-2">
                <Plus className="h-4 w-4" />
                Nuevo proveedor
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
                placeholder="Buscar proveedor..."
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
              <ProveedorTableBody
                isLoading={data.isLoading}
                proveedores={data.proveedores}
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

      <ProveedorModal
        open={modal.modalOpen}
        onClose={modal.cerrarModal}
        onSubmit={modal.onModalSubmit}
        proveedor={modal.selected}
      />

      <ConfirmDialog
        open={confirm.abierto}
        onClose={confirm.cerrar}
        onConfirm={() => eliminar(confirm.idSeleccionado!)}
        title="¿Eliminar proveedor?"
      />
      <ImportacionModal importacion={importacion} />
    </div>
  )
}
