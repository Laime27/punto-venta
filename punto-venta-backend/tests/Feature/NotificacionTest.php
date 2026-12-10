<?php

use App\Enums\EstadoCajaEnum;
use App\Enums\EstadoCotizacionEnum;
use App\Models\Caja;
use App\Models\Cotizacion;
use App\Models\Notificacion;
use App\Models\Producto;
use App\Models\Rol;
use App\Models\User;
use App\Services\Notificacion\NotificacionService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

function crearProducto(float $stock, float $minimo = 10): Producto
{
    return Producto::create([
        'nombre' => 'Arroz',
        'precio_venta' => 5,
        'stock' => $stock,
        'stock_minimo' => $minimo,
    ]);
}

function clavesDeNotificaciones(): array
{
    return Notificacion::orderBy('clave')->pluck('clave')->all();
}

it('avisa de stock bajo al momento en que baja', function () {
    $producto = crearProducto(100);
    expect(clavesDeNotificaciones())->toBe([]);

    $producto->update(['stock' => 8]);

    expect(clavesDeNotificaciones())->toBe(["stock_bajo:{$producto->id}"])
        ->and(Notificacion::first()->mensaje)->toContain('quedan 8');
});

it('cambia de por agotarse a stock bajo sin duplicar el aviso', function () {
    $producto = crearProducto(14);
    expect(clavesDeNotificaciones())->toBe(["stock_por_agotarse:{$producto->id}"]);

    $producto->update(['stock' => 5]);

    expect(clavesDeNotificaciones())->toBe(["stock_bajo:{$producto->id}"]);
});

it('quita el aviso cuando el stock se repone o se elimina el producto', function () {
    $repuesto = crearProducto(5);
    $repuesto->update(['stock' => 100]);
    expect(clavesDeNotificaciones())->toBe([]);

    $eliminado = crearProducto(5);
    $eliminado->nombre = 'Azúcar';
    $eliminado->save();
    $eliminado->delete();
    expect(clavesDeNotificaciones())->toBe([]);
});

it('detecta al listar la caja que quedo abierta de otro dia', function () {
    $usuario = User::factory()->create();
    $caja = Caja::withoutEvents(fn () => Caja::create([
        'abierto_por' => $usuario->id,
        'fecha_apertura' => now()->subDays(2),
        'monto_apertura' => 0,
        'estado' => EstadoCajaEnum::ABIERTA->value,
    ]));

    app(NotificacionService::class)->listar($usuario);

    expect(clavesDeNotificaciones())->toBe(["caja_sin_cerrar:{$caja->id}"]);
});

it('quita el aviso de caja sin cerrar al cerrarla', function () {
    $usuario = User::factory()->create();
    $caja = Caja::withoutEvents(fn () => Caja::create([
        'abierto_por' => $usuario->id,
        'fecha_apertura' => now()->subDays(2),
        'monto_apertura' => 0,
        'estado' => EstadoCajaEnum::ABIERTA->value,
    ]));
    app(NotificacionService::class)->sincronizar();
    expect(clavesDeNotificaciones())->toBe(["caja_sin_cerrar:{$caja->id}"]);

    $caja->update(['estado' => EstadoCajaEnum::CERRADA->value]);

    expect(clavesDeNotificaciones())->toBe([]);
});

it('sincronizar las fechas no borra los avisos de stock', function () {
    $producto = crearProducto(5);

    app(NotificacionService::class)->sincronizarFechas();

    expect(clavesDeNotificaciones())->toBe(["stock_bajo:{$producto->id}"]);
});

it('avisa de la cotizacion por vencer al crearla y la quita al rechazarla', function () {
    $usuario = User::factory()->create();
    $cotizacion = Cotizacion::create([
        'serie' => 'CT01',
        'correlativo' => '00000001',
        'fecha_emision' => now(),
        'fecha_vencimiento' => now()->addDay(),
        'estado' => EstadoCotizacionEnum::PENDIENTE->value,
        'user_id' => $usuario->id,
    ]);
    expect(clavesDeNotificaciones())->toBe(["cotizacion_por_vencer:{$cotizacion->id}"]);

    $cotizacion->update(['estado' => EstadoCotizacionEnum::RECHAZADA->value]);

    expect(clavesDeNotificaciones())->toBe([]);
});

it('revisa las alertas una sola vez al dia al listar', function () {
    $usuario = User::factory()->create();
    $usuario->assignRole(Rol::findOrCreate(Rol::ADMINISTRADOR));
    $producto = crearProducto(5);
    Notificacion::query()->delete();

    $this->actingAs($usuario)->getJson('/api/notificacion')->assertOk()->assertJsonPath('no_leidas', 1);
    expect(clavesDeNotificaciones())->toBe(["stock_bajo:{$producto->id}"]);

    Notificacion::query()->delete();
    $this->getJson('/api/notificacion')->assertOk()->assertJsonPath('no_leidas', 0);

    $this->travel(1)->days();
    $this->getJson('/api/notificacion')->assertOk()->assertJsonPath('no_leidas', 1);
});

function usuarioConNotificaciones(int $cantidad): array
{
    $usuario = User::factory()->create();
    $usuario->assignRole(Rol::findOrCreate(Rol::ADMINISTRADOR));

    foreach (range(1, $cantidad) as $numero) {
        Producto::create(['nombre' => "Producto {$numero}", 'precio_venta' => 5, 'stock' => 1, 'stock_minimo' => 10]);
    }

    return [$usuario, app(NotificacionService::class)];
}

it('marca todas como leidas sin eliminarlas', function () {
    [$usuario, $servicio] = usuarioConNotificaciones(3);
    expect($servicio->listar($usuario)['no_leidas'])->toBe(3);

    $servicio->marcarTodasLeidas($usuario);

    $resultado = $servicio->listar($usuario);
    expect($resultado['no_leidas'])->toBe(0)
        ->and($resultado['notificaciones'])->toHaveCount(3)
        ->and($resultado['notificaciones']->every(fn ($notificacion) => $notificacion->leida_at !== null))->toBeTrue();
});

it('elimina todas solo para el usuario que lo pide', function () {
    [$usuario, $servicio] = usuarioConNotificaciones(3);
    $otro = User::factory()->create();
    $otro->assignRole(Rol::ADMINISTRADOR);

    $servicio->eliminarTodas($usuario);

    expect($servicio->listar($usuario)['notificaciones'])->toHaveCount(0)
        ->and($servicio->listar($otro)['notificaciones'])->toHaveCount(3);
});

it('conserva lo leido al eliminar todas y no reaparecen al sincronizar', function () {
    [$usuario, $servicio] = usuarioConNotificaciones(2);
    $servicio->marcarTodasLeidas($usuario);
    $servicio->eliminarTodas($usuario);

    $servicio->sincronizar();

    expect($servicio->listar($usuario)['notificaciones'])->toHaveCount(0);
});

it('expone leer todo y eliminar todo por la api', function () {
    [$usuario] = usuarioConNotificaciones(1);

    $this->actingAs($usuario)->postJson('/api/notificacion/leer-todas')->assertNoContent();
    $this->actingAs($usuario)->postJson('/api/notificacion/eliminar-todas')->assertNoContent();
});
