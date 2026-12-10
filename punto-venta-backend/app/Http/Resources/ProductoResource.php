<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class ProductoResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nombre' => $this->nombre,
            'descripcion' => $this->descripcion,
            'precio_compra' => $this->when($request->user()?->can('producto.ver_costo'), $this->precio_compra),
            'precio_venta' => $this->precio_venta,
            'precio_mayoreo' => $this->precio_mayoreo,
            'stock' => $this->stock,
            'stock_minimo' => $this->stock_minimo,
            'codigo_barras' => $this->codigo_barras,
            'imagen' => $this->imagen,
            'disponible_venta' => (bool) $this->disponible_venta,
            'categoria_id' => $this->categoria_id,
            'unidad_id' => $this->unidad_id,
            'categoria' => $this->whenLoaded('categoria', fn () => $this->categoria?->only(['id', 'nombre'])),
            'unidad' => $this->whenLoaded('unidad', fn () => $this->unidad?->only(['id', 'nombre', 'abreviatura', 'permite_decimales'])),
            'proveedores' => $this->whenLoaded('proveedores', fn () => $this->proveedores->map->only(['id', 'nombre'])),
        ];
    }
}
