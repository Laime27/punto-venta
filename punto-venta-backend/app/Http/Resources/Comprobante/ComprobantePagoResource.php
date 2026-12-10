<?php

namespace App\Http\Resources\Comprobante;

use App\Http\Resources\BaseResource;
use Illuminate\Http\Request;

class ComprobantePagoResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'comprobante_id' => $this->comprobante_id,
            'metodo_pago_id' => $this->metodo_pago_id,
            'tipo' => $this->tipo,
            'monto' => $this->monto,
            'created_at' => $this->created_at,
            'metodo_pago' => $this->whenLoaded('metodoPago', fn () => $this->metodoPago?->only(['id', 'nombre'])),
        ];
    }
}
