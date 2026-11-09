import { Plus, Upload } from "lucide-react"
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
import { Badge } from "@/components/ui/badge"
import { useProductoHook } from "../hooks/ProductoHook"
import { ProductoCarts } from "./ProductoCarts"
import { ProductoTableBody } from "./ProductoTableBody"
import { ProductoFilters } from "./ProductoFilters"
import { ProductoImportModal } from "./ProductoImportModal"
import { useProductoImportHook } from "../hooks/ProductoImportHook"
import { Card, CardContent } from "@/components/ui/card"
import { StockLeyenda } from "@/components/StockBadge"
import { Puede } from "@/features/auth/components/Puede"

export function ProductoTable() {
  const { datos, paginacion, eliminar, filtrosState, listarSelectCategoria } = useProductoHook()
  const importHook = useProductoImportHook()
  const confirm = useConfirmDialog()
  const navigate = useNavigate()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          Productos
          <Badge>{datos.total}</Badge>
        </h2>
        <div className="flex items-center gap-2">
          <Puede permiso="producto.importar">
            <Button variant="outline" onClick={importHook.funciones.abrirModal} className="gap-2">
              <Upload className="h-4 w-4" />
              Importar Excel
            </Button>
          </Puede>
          <Puede permiso="producto.crear">
            <Button onClick={() => navigate("/producto/crear")} className="gap-2">
              <Plus className="h-4 w-4" />
              Nuevo producto
            </Button>
          </Puede>
        </div>
      </div>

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

      <ProductoImportModal
        importHook={importHook}
      />
    </div>
  )
}
