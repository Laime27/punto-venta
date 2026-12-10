<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class UsuarioResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        $rol = $this->roles->first();

        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'activo' => $this->activo,
            'es_dueno' => $this->is_admin,
            'rol' => $rol ? ['id' => $rol->id, 'nombre' => $rol->name] : null,
            'created_at' => $this->created_at?->toDateTimeString(),
        ];
    }
}
