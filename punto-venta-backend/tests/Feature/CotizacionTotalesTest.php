<?php

use App\Enums\TipoComprobanteEnum;
use App\Models\Producto;
use App\Models\TipoComprobante;
use App\Models\User;
use App\Services\CotizacionService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('guarda el subtotal antes del descuento global', function () {
    TipoComprobante::create(['codigo_sunat' => TipoComprobanteEnum::COTIZACION->value, 'nombre' => 'COTIZACIÓN', 'serie' => 'CT01', 'activo' => true]);
    $this->actingAs(User::factory()->create());
    $arroz = Producto::create(['nombre' => 'Arroz', 'precio_venta' => 24.5]);
    $aceite = Producto::create(['nombre' => 'Aceite', 'precio_venta' => 9.9]);

    $cotizacion = app(CotizacionService::class)->crearCotizacion([
        'descuento' => 10,
        'porcentaje_impuesto' => 0,
        'detalles' => [
            ['producto_id' => $arroz->id, 'cantidad' => 4, 'precio_unitario' => 24.5],
            ['producto_id' => $aceite->id, 'cantidad' => 6, 'precio_unitario' => 9.9],
        ],
    ]);

    expect((float) $cotizacion->subtotal)->toBe(157.4)
        ->and((float) $cotizacion->descuento)->toBe(10.0)
        ->and((float) $cotizacion->total)->toBe(147.4);
});
