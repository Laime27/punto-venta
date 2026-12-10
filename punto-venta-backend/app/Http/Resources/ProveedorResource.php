<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class ProveedorResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nombre' => $this->nombre,
            'correo' => $this->correo,
            'telefono' => $this->telefono,
            'direccion' => $this->direccion,
            'nota' => $this->nota,
        ];
    }
}
