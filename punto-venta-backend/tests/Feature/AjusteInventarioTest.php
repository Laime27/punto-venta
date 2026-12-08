<?php

use App\Enums\TipoMovimientoEnum;
use App\Models\HistorialMovimiento;
use App\Models\Producto;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
    $this->actingAs(User::where('name', 'admin')->firstOrFail());
    $this->producto = Producto::create(['nombre' => 'Arroz', 'precio_venta' => 5, 'precio_compra' => 3, 'stock' => 10, 'stock_minimo' => 2]);
});

function registrarAjuste(int $tipo, float $cantidad)
{
    return test()->postJson('/api/ajuste-inventario', [
        'tipo_movimiento_id' => $tipo,
        'detalles' => [['producto_id' => test()->producto->id, 'cantidad' => $cantidad]],
    ]);
}

it('suma al stock al recibir artículos y lo deja en el kardex', function () {
    registrarAjuste(TipoMovimientoEnum::RECIBIR_ARTICULOS->value, 25)->assertSuccessful();

    expect((float) $this->producto->fresh()->stock)->toBe(35.0);

    $movimiento = HistorialMovimiento::where('tipo_movimiento_id', TipoMovimientoEnum::RECIBIR_ARTICULOS->value)->firstOrFail();
    expect($movimiento->operacion)->toBe('+')
        ->and((float) $movimiento->cantidad)->toBe(25.0)
        ->and((float) $movimiento->stock_anterior)->toBe(10.0)
        ->and((float) $movimiento->stock_actual)->toBe(35.0);
});

it('no permite recibir artículos con cantidad cero', function () {
    registrarAjuste(TipoMovimientoEnum::RECIBIR_ARTICULOS->value, 0)->assertStatus(400);

    expect((float) $this->producto->fresh()->stock)->toBe(10.0);
});

it('sigue sin permitir una pérdida mayor al stock', function () {
    registrarAjuste(TipoMovimientoEnum::PERDIDA->value, 11)->assertStatus(400);

    expect((float) $this->producto->fresh()->stock)->toBe(10.0);
});

it('ignora el stock al editar un producto', function () {
    $this->putJson("/api/producto/{$this->producto->id}", [
        'nombre' => 'Arroz extra',
        'precio_venta' => 5,
        'stock' => 999,
    ])->assertSuccessful();

    $producto = $this->producto->fresh();
    expect($producto->nombre)->toBe('Arroz extra')
        ->and((float) $producto->stock)->toBe(10.0)
        ->and(HistorialMovimiento::where('tipo_movimiento_id', TipoMovimientoEnum::ARTICULO_EDITADO->value)->exists())->toBeFalse();
});
