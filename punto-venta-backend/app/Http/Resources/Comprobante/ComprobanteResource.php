<?php

namespace App\Http\Resources\Comprobante;

use App\Http\Resources\BaseResource;
use Illuminate\Http\Request;

class ComprobanteResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'codigo_venta' => $this->codigo_venta,
            'serie' => $this->serie,
            'correlativo' => $this->correlativo,
            'cliente_id' => $this->cliente_id,
            'tipo_comprobante_id' => $this->tipo_comprobante_id,
            'fecha_emision' => $this->fecha_emision,
            'subtotal' => $this->subtotal,
            'impuesto' => $this->impuesto,
            'descuento' => $this->descuento,
            'total' => $this->total,
            'forma_pago' => $this->forma_pago,
            'estado' => $this->estado,
            'motivo_anulacion' => $this->motivo_anulacion,
            'user_id' => $this->user_id,
            'caja_id' => $this->caja_id,
            'created_at' => $this->created_at,
            'cliente' => $this->whenLoaded('cliente', fn () => $this->cliente?->only(['id', 'nombre', 'telefono', 'correo'])),
            'tipo_comprobante' => $this->whenLoaded('tipoComprobante', fn () => $this->tipoComprobante?->only(['id', 'nombre', 'codigo_sunat', 'serie'])),
            'user' => $this->whenLoaded('user', fn () => $this->user?->only(['id', 'name'])),
            'caja' => $this->whenLoaded('caja', fn () => $this->caja?->only(['id'])),
            'pagos' => ComprobantePagoResource::collection($this->whenLoaded('pagos')),
            'detalles' => ComprobanteDetalleResource::collection($this->whenLoaded('detalles')),
            'creditos' => $this->whenLoaded('creditos', fn () => $this->creditos->map->only(['id', 'comprobante_id', 'fecha', 'monto', 'saldo_pendiente', 'estado'])),
        ];
    }
}
