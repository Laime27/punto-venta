<?php

namespace App\Http\Resources\Cotizacion;

use App\Http\Resources\BaseResource;
use Illuminate\Http\Request;

class CotizacionResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'serie' => $this->serie,
            'correlativo' => $this->correlativo,
            'cliente_id' => $this->cliente_id,
            'user_id' => $this->user_id,
            'fecha_emision' => $this->fecha_emision,
            'fecha_vencimiento' => $this->fecha_vencimiento,
            'estado' => $this->estado,
            'motivo_rechazo' => $this->motivo_rechazo,
            'subtotal' => $this->subtotal,
            'descuento' => $this->descuento,
            'porcentaje_impuesto' => $this->porcentaje_impuesto,
            'monto_impuesto' => $this->monto_impuesto,
            'total' => $this->total,
            'observaciones' => $this->observaciones,
            'comprobante_id' => $this->comprobante_id,
            'cliente' => $this->whenLoaded('cliente', fn () => $this->cliente?->only(['id', 'nombre', 'correo', 'telefono'])),
            'comprobante' => $this->whenLoaded('comprobante', fn () => $this->comprobante?->only(['id', 'serie', 'correlativo'])),
            'detalles' => CotizacionDetalleResource::collection($this->whenLoaded('detalles')),
        ];
    }
}
