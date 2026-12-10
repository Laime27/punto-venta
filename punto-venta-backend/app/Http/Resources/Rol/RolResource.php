<?php

namespace App\Http\Resources\Rol;

use App\Http\Resources\BaseResource;
use Illuminate\Http\Request;

class RolResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'descripcion' => $this->descripcion,
            'usuarios' => (int) $this->usuarios_count,
            'permisos' => $this->permissions_count,
            'es_administrador' => $this->esAdministrador(),
        ];
    }
}
