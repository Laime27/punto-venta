<?php

namespace App\Http\Resources\OrdenCompra;

use App\Http\Resources\BaseResource;
use Illuminate\Http\Request;

class OrdenCompraResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'serie' => $this->serie,
            'correlativo' => $this->correlativo,
            'proveedor_id' => $this->proveedor_id,
            'user_id' => $this->user_id,
            'fecha_emision' => $this->fecha_emision,
            'fecha_recepcion' => $this->fecha_recepcion,
            'estado' => $this->estado,
            'total_estimado' => $this->total_estimado,
            'total_real' => $this->total_real,
            'observaciones' => $this->observaciones,
            'proveedor' => $this->whenLoaded('proveedor', fn () => $this->proveedor?->only(['id', 'nombre'])),
            'user' => $this->whenLoaded('user', fn () => $this->user?->only(['id', 'name'])),
            'detalles' => OrdenCompraDetalleResource::collection($this->whenLoaded('detalles')),
        ];
    }
}
