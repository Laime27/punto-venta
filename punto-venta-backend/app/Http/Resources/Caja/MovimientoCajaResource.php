<?php

namespace App\Http\Resources\Caja;

use App\Http\Resources\BaseResource;
use Illuminate\Http\Request;

class MovimientoCajaResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'caja_id' => $this->caja_id,
            'tipo' => $this->tipo,
            'monto' => $this->monto,
            'motivo' => $this->motivo,
            'observaciones' => $this->observaciones,
            'created_at' => $this->created_at,
            'user' => $this->whenLoaded('user', fn () => $this->user?->only(['id', 'name'])),
        ];
    }
}
