<?php

use App\Models\Categoria;
use App\Models\Cliente;
use App\Models\MetodoPago;
use App\Models\Producto;
use App\Models\Proveedor;
use App\Models\Rol;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
    $this->admin = User::where('name', 'admin')->firstOrFail();
    $this->actingAs($this->admin);
});

it('actualiza una categoría sin cambios', function () {
    $categoria = Categoria::create(['nombre' => 'Bebidas']);

    $this->putJson("/api/categoria/{$categoria->id}", ['nombre' => 'Bebidas'])->assertSuccessful();
});

it('no permite renombrar una categoría con el nombre de otra', function () {
    Categoria::create(['nombre' => 'Bebidas']);
    $categoria = Categoria::create(['nombre' => 'Lácteos']);

    $this->putJson("/api/categoria/{$categoria->id}", ['nombre' => 'Bebidas'])->assertStatus(422);
});

it('actualiza un método de pago sin cambios', function () {
    $metodo = MetodoPago::firstOrFail();

    $this->putJson("/api/metodo-pago/{$metodo->id}", ['nombre' => $metodo->nombre, 'tipo' => $metodo->tipo])->assertSuccessful();
});

it('no permite renombrar un método de pago con el nombre de otro', function () {
    [$primero, $segundo] = MetodoPago::take(2)->get();

    $this->putJson("/api/metodo-pago/{$segundo->id}", ['nombre' => $primero->nombre, 'tipo' => $segundo->tipo])->assertStatus(422);
});

it('actualiza un producto sin cambios', function () {
    $producto = Producto::create(['nombre' => 'Arroz', 'codigo_barras' => '775001', 'precio_venta' => 5, 'precio_compra' => 3, 'stock' => 10, 'stock_minimo' => 2]);

    $this->postJson("/api/producto/{$producto->id}?_method=PUT", [
        'nombre' => 'Arroz',
        'codigo_barras' => '775001',
        'precio_venta' => 5,
    ])->assertSuccessful();
});

it('actualiza un cliente sin cambios', function () {
    $cliente = Cliente::create(['nombre' => 'Ana', 'correo' => 'ana@example.com']);

    $this->putJson("/api/cliente/{$cliente->id}", ['nombre' => 'Ana', 'correo' => 'ana@example.com'])->assertSuccessful();
});

it('actualiza un proveedor sin cambios', function () {
    $proveedor = Proveedor::create(['nombre' => 'Distribuidora', 'correo' => 'ventas@example.com']);

    $this->putJson("/api/proveedor/{$proveedor->id}", ['nombre' => 'Distribuidora', 'correo' => 'ventas@example.com'])->assertSuccessful();
});

it('actualiza un rol sin cambios', function () {
    $rol = Rol::where('name', '!=', Rol::ADMINISTRADOR)->with('permissions:id')->firstOrFail();

    $this->putJson("/api/rol/{$rol->id}", [
        'name' => $rol->name,
        'descripcion' => $rol->descripcion,
        'permisos' => $rol->permissions->pluck('id')->all() ?: [1],
    ])->assertSuccessful();
});

it('actualiza un usuario sin cambios', function () {
    $usuario = User::factory()->create(['email' => 'caja@example.com']);
    $usuario->assignRole('Cajero');

    $this->putJson("/api/usuario/{$usuario->id}", [
        'name' => $usuario->name,
        'email' => 'caja@example.com',
        'rol_id' => $usuario->roles->first()->id,
    ])->assertSuccessful();
});
