<?php

namespace App\Http\Resources\Rol;

use App\Http\Resources\BaseResource;
use Illuminate\Http\Request;

class RolDetalleResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'descripcion' => $this->descripcion,
            'es_administrador' => $this->esAdministrador(),
            'permisos' => $this->permissions->pluck('id'),
        ];
    }
}
