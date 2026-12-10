<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class EmpresaResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nombre' => $this->nombre,
            'ruc' => $this->ruc,
            'telefono' => $this->telefono,
            'email' => $this->email,
            'direccion' => $this->direccion,
            'logo' => $this->logo,
            'moneda_simbolo' => $this->moneda_simbolo,
            'timezone' => $this->timezone,
        ];
    }
}
