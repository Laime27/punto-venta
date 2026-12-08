import type { UseFormReturn } from "react-hook-form"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { ProductoFormValues } from "../../validations/ProductoValidation"

interface ProductoInventarioFormProps {
  form: UseFormReturn<ProductoFormValues>
  edicion?: boolean
}

export function ProductoInventarioForm({ form, edicion = false }: ProductoInventarioFormProps) {
  const {
    register,
    formState: { errors },
  } = form

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Inventario</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="stock">Stock actual</Label>
            <Input
              id="stock"
              type="number"
              step="0.01"
              readOnly={edicion}
              className={edicion ? "bg-muted cursor-not-allowed" : undefined}
              {...register("stock")}
            />
            {edicion && (
              <p className="text-xs text-muted-foreground">
                Para cambiar el stock usa una orden de compra o un ajuste de inventario.
              </p>
            )}
            {errors.stock && (
              <p className="text-xs text-destructive">
                {errors.stock.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="stock_minimo">Stock mínimo</Label>
            <Input
              id="stock_minimo"
              type="number"
              step="0.01"
              {...register("stock_minimo")}
            />
            {errors.stock_minimo && (
              <p className="text-xs text-destructive">
                {errors.stock_minimo.message}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
