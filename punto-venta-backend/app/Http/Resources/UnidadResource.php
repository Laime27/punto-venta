<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class UnidadResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nombre' => $this->nombre,
            'abreviatura' => $this->abreviatura,
            'permite_decimales' => (bool) $this->permite_decimales,
        ];
    }
}
