import { Plus } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { AppPagination } from "@/components/AppPagination"
import { ConfirmDialog } from "@/components/ConfirmDialog"
import { useConfirmDialog } from "@/hooks/useConfirmDialog"
import {
  Table,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { useProductoHook } from "../hooks/ProductoHook"
import { ProductoCarts } from "./ProductoCarts"
import { ProductoTableBody } from "./ProductoTableBody"
import { ProductoFilters } from "./ProductoFilters"
import { useProductoExcel } from "../hooks/useProductoExcel"
import { EncabezadoPagina } from "@/components/EncabezadoPagina"
import { AccionesExcel } from "@/components/importacion/AccionesExcel"
import { ImportacionModal } from "@/components/importacion/ImportacionModal"
import { Card, CardContent } from "@/components/ui/card"
import { StockLeyenda } from "@/components/StockBadge"
import { Puede } from "@/features/auth/components/Puede"

export function ProductoTable() {
  const { datos, paginacion, eliminar, filtrosState, listarSelectCategoria } = useProductoHook()
  const { importacion, exportacion } = useProductoExcel()
  const confirm = useConfirmDialog()
  const navigate = useNavigate()

  return (
    <div className="space-y-4">
      <EncabezadoPagina
        titulo="Productos"
        total={datos.total}
        acciones={
          <>
            <AccionesExcel
              permisoImportar="producto.importar"
              permisoExportar="producto.exportar"
              exportando={exportacion.exportando}
              onImportar={importacion.funciones.abrirModal}
              onExportar={exportacion.exportar}
            />
            <Puede permiso="producto.crear">
              <Button onClick={() => navigate("/producto/crear")} className="gap-2">
                <Plus className="h-4 w-4" />
                Nuevo producto
              </Button>
            </Puede>
          </>
        }
      />

      <div className="w-full">
        <ProductoCarts />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="p-6 w-full space-y-4">
            <ProductoFilters
              filtrosState={filtrosState}
              listarSelectCategoria={listarSelectCategoria}
            />
            <StockLeyenda />
          </div>

          <div className="border-t">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Imagen</TableHead>
                  <TableHead>Producto</TableHead>
                  <TableHead>Categoría</TableHead>
                  <Puede permiso="producto.ver_costo">
                    <TableHead className="whitespace-nowrap">P. Costo</TableHead>
                  </Puede>
                  <TableHead className="whitespace-nowrap">P. Mayoreo</TableHead>
                  <TableHead className="whitespace-nowrap">P. Venta</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>En Venta</TableHead>
                  <TableHead className="w-28">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <ProductoTableBody
                isLoading={datos.isLoading}
                productos={datos.productos}
                onEdit={(id) => navigate(`/producto/${id}/editar`)}
                onKardex={(id) => navigate(`/producto/${id}/kardex`)}
                onDelete={confirm.abrir}
              />
            </Table>
          </div>

          <div className="p-6">
            <AppPagination
              page={paginacion.pagina}
              totalPages={paginacion.totalPaginas}
              onPageChange={paginacion.setPagina}
              disabled={datos.isLoading}
            />
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirm.abierto}
        onClose={confirm.cerrar}
        onConfirm={() => eliminar(confirm.idSeleccionado!)}
        title="¿Eliminar producto?"
      />

      <ImportacionModal importacion={importacion} />
    </div>
  )
}
