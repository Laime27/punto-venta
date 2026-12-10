<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class CategoriaResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nombre' => $this->nombre,
        ];
    }
}
