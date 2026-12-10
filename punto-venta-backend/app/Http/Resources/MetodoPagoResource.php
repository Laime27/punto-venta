<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class MetodoPagoResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nombre' => $this->nombre,
            'tipo' => $this->tipo,
            'activo' => (bool) $this->activo,
        ];
    }
}
