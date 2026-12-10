<?php

namespace App\Http\Resources\Cotizacion;

use App\Http\Resources\BaseResource;
use Illuminate\Http\Request;

class CotizacionDetalleResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'producto_id' => $this->producto_id,
            'cantidad' => $this->cantidad,
            'precio_unitario' => $this->precio_unitario,
            'descuento_unitario' => $this->descuento_unitario,
            'subtotal' => $this->subtotal,
            'producto' => $this->whenLoaded('producto', fn () => $this->producto?->only(['id', 'nombre', 'codigo_barras', 'precio_venta', 'stock'])),
        ];
    }
}
