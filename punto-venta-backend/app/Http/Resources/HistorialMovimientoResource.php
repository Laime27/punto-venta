<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class HistorialMovimientoResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'operacion' => $this->operacion,
            'cantidad' => $this->cantidad,
            'stock_anterior' => $this->stock_anterior,
            'stock_actual' => $this->stock_actual,
            'observacion' => $this->observacion,
            'fecha_emision' => $this->fecha_emision,
            'nombre_documento' => $this->nombre_documento,
            'producto' => $this->producto?->only(['id', 'nombre', 'codigo_barras']),
            'user' => $this->user?->only(['id', 'name']),
            'tipo_movimiento' => $this->tipoMovimiento?->only(['id', 'nombre']),
            'documento' => $this->documento?->only(['id', 'serie', 'correlativo']),
        ];
    }
}
