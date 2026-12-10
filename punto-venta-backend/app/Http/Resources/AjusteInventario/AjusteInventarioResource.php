<?php

namespace App\Http\Resources\AjusteInventario;

use App\Http\Resources\BaseResource;
use Illuminate\Http\Request;

class AjusteInventarioResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'serie' => $this->serie,
            'correlativo' => $this->correlativo,
            'tipo_movimiento_id' => $this->tipo_movimiento_id,
            'motivo' => $this->motivo,
            'fecha_emision' => $this->fecha_emision,
            'user_id' => $this->user_id,
            'detalles_count' => $this->whenCounted('detalles'),
            'tipo_movimiento' => $this->whenLoaded('tipoMovimiento', fn () => $this->tipoMovimiento?->only(['id', 'nombre'])),
            'user' => $this->whenLoaded('user', fn () => $this->user?->only(['id', 'name'])),
            'detalles' => AjusteInventarioDetalleResource::collection($this->whenLoaded('detalles')),
        ];
    }
}
