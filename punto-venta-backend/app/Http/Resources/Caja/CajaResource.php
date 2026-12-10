<?php

namespace App\Http\Resources\Caja;

use App\Http\Resources\BaseResource;
use App\Http\Resources\Comprobante\ComprobanteResource;
use Illuminate\Http\Request;

class CajaResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'abierto_por' => $this->whenLoaded('abiertoPor', fn () => $this->abiertoPor?->only(['id', 'name'])),
            'cerrado_por' => $this->whenLoaded('cerradoPor', fn () => $this->cerradoPor?->only(['id', 'name'])),
            'fecha_apertura' => $this->fecha_apertura,
            'fecha_cierre' => $this->fecha_cierre,
            'monto_apertura' => $this->monto_apertura,
            'saldo_teorico' => $this->saldo_teorico,
            'monto_real' => $this->monto_real,
            'diferencia' => $this->diferencia,
            'estado' => $this->estado,
            'observaciones' => $this->observaciones,
            'movimientos' => MovimientoCajaResource::collection($this->whenLoaded('movimientos')),
            'comprobantes' => ComprobanteResource::collection($this->whenLoaded('comprobantes')),
        ];
    }
}
