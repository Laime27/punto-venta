<?php

namespace App\Http\Resources\Comprobante;

use App\Http\Resources\BaseResource;
use Illuminate\Http\Request;

class ComprobanteDetalleResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'producto_id' => $this->producto_id,
            'cantidad' => $this->cantidad,
            'precio_unitario' => $this->precio_unitario,
            'subtotal' => $this->subtotal,
            'producto' => $this->whenLoaded('producto', fn () => $this->producto ? [
                'id' => $this->producto->id,
                'nombre' => $this->producto->nombre,
                'codigo_barras' => $this->producto->codigo_barras,
                'unidad' => $this->producto->unidad?->only(['id', 'nombre', 'abreviatura']),
            ] : null),
        ];
    }
}
