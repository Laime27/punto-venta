<?php

namespace App\Http\Resources\AjusteInventario;

use App\Http\Resources\BaseResource;
use Illuminate\Http\Request;

class AjusteInventarioDetalleResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'producto_id' => $this->producto_id,
            'cantidad' => $this->cantidad,
            'stock_anterior' => $this->stock_anterior,
            'stock_actual' => $this->stock_actual,
            'diferencia' => $this->diferencia,
            'costo_unitario' => $this->costo_unitario,
            'producto' => $this->whenLoaded('producto', fn () => [
                'id' => $this->producto?->id,
                'nombre' => $this->producto?->nombre,
                'codigo_barras' => $this->producto?->codigo_barras,
                'unidad' => $this->producto?->unidad?->only(['id', 'nombre', 'abreviatura']),
            ]),
        ];
    }
}
