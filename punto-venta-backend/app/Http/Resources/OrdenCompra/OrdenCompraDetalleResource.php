<?php

namespace App\Http\Resources\OrdenCompra;

use App\Http\Resources\BaseResource;
use Illuminate\Http\Request;

class OrdenCompraDetalleResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'producto_id' => $this->producto_id,
            'cantidad_pedida' => $this->cantidad_pedida,
            'cantidad_recibida' => $this->cantidad_recibida,
            'precio_unitario' => $this->precio_unitario,
            'producto' => $this->whenLoaded('producto', fn () => $this->producto?->only(['id', 'nombre', 'codigo_barras'])),
        ];
    }
}
