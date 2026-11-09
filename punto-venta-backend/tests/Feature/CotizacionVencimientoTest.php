<?php

use App\Enums\EstadoCotizacionEnum;
use App\Models\Cotizacion;
use App\Models\User;
use App\Services\CotizacionService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

function estadoTrasListar(?string $fechaVencimiento): string
{
    $cotizacion = Cotizacion::create([
        'serie' => 'CT01',
        'correlativo' => uniqid(),
        'fecha_emision' => now()->subMonth(),
        'fecha_vencimiento' => $fechaVencimiento,
        'estado' => EstadoCotizacionEnum::PENDIENTE->value,
        'user_id' => User::factory()->create()->id,
    ]);

    app(CotizacionService::class)->listarCotizaciones([]);

    return $cotizacion->fresh()->estado;
}

it('sigue pendiente todo el dia de su vencimiento', function () {
    $this->travelTo(now()->setTime(23, 59));

    expect(estadoTrasListar(today()->toDateString()))->toBe(EstadoCotizacionEnum::PENDIENTE->value);
});

it('pasa a vencida al dia siguiente de su vencimiento', function () {
    expect(estadoTrasListar(today()->subDay()->toDateString()))->toBe(EstadoCotizacionEnum::VENCIDA->value);
});

it('sigue pendiente si vence mas adelante o no tiene vencimiento', function () {
    expect(estadoTrasListar(today()->addDay()->toDateString()))->toBe(EstadoCotizacionEnum::PENDIENTE->value)
        ->and(estadoTrasListar(null))->toBe(EstadoCotizacionEnum::PENDIENTE->value);
});
