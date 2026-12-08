<?php

use App\Models\Cliente;
use App\Models\Proveedor;
use App\Models\Rol;
use App\Models\User;
use App\Services\Importacion\ClienteImportacionService;
use App\Services\Importacion\ProveedorImportacionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;

uses(RefreshDatabase::class);

function filaContacto(int $fila, string $nombre, ?string $correo = null, ?string $telefono = null): array
{
    return ['fila' => $fila, 'nombre' => $nombre, 'correo' => $correo, 'telefono' => $telefono, 'direccion' => null, 'nota' => null];
}

function camposConError(array $resultado): array
{
    return collect($resultado['errores'])->map(fn (array $error) => "{$error['fila']}.{$error['campo']}")->all();
}

it('limpia los espacios y no duplica al volver a importar el mismo nombre', function () {
    $servicio = app(ClienteImportacionService::class);

    $servicio->importarFilas([filaContacto(2, '  María   Quispe  ', ' MARIA@GMAIL.COM ', '987 654 321')]);
    $resultado = $servicio->importarFilas([filaContacto(2, 'Maria  QUISPE', null, '999 888 777')]);

    $cliente = Cliente::sole();
    expect($resultado['exito'])->toBeTrue()
        ->and($cliente->nombre)->toBe('María Quispe')
        ->and($cliente->correo)->toBe('maria@gmail.com')
        ->and($cliente->telefono)->toBe('999 888 777');
});

it('rechaza nombres y correos repetidos dentro del archivo sin guardar nada', function () {
    $resultado = app(ProveedorImportacionService::class)->importarFilas([
        filaContacto(2, 'Distribuidora Gloria', 'ventas@gloria.pe'),
        filaContacto(3, 'distribuidora  gloria'),
        filaContacto(4, 'Backus', 'VENTAS@gloria.pe'),
    ]);

    expect($resultado['exito'])->toBeFalse()
        ->and(camposConError($resultado))->toBe(['3.nombre', '4.correo'])
        ->and(Proveedor::count())->toBe(0);
});

it('valida correo, telefono y nombre obligatorio', function () {
    $resultado = app(ClienteImportacionService::class)->importarFilas([
        ['fila' => 2, 'nombre' => '', 'correo' => 'carlos@hotmail', 'telefono' => 'abc'],
    ]);

    expect(camposConError($resultado))->toEqualCanonicalizing(['2.nombre', '2.correo', '2.telefono']);
});

it('no deja usar el nombre del cliente del sistema ni lo exporta', function () {
    Cliente::create(['nombre' => 'Cliente General', 'es_sistema' => true]);
    Cliente::create(['nombre' => 'Bodega Rosita']);
    $servicio = app(ClienteImportacionService::class);

    $resultado = $servicio->importarFilas([filaContacto(2, 'cliente general')]);

    expect(camposConError($resultado))->toBe(['2.nombre'])
        ->and(array_column($servicio->exportar(), 0))->toBe(['Bodega Rosita']);
});

it('avisa cuando el nombre ya existe con otro correo', function () {
    Proveedor::create(['nombre' => 'Mayorista Santa Anita', 'correo' => 'santa@anita.pe']);

    $resultado = app(ProveedorImportacionService::class)->importarFilas([
        filaContacto(2, 'Mayorista Santa Anita', 'otro@anita.pe'),
    ]);

    expect(camposConError($resultado))->toBe(['2.nombre'])
        ->and(Proveedor::sole()->correo)->toBe('santa@anita.pe');
});

it('importa un archivo csv por la api y devuelve las filas cuando hay errores', function () {
    $this->actingAs(User::factory()->create()->assignRole(Rol::findOrCreate(Rol::ADMINISTRADOR)));
    $contenido = "nombre,correo,telefono,direccion,nota\nPollería El Rey,,987654321,Av. Lima 1,\nPollería El Rey,,,,\n";

    $respuesta = $this->post('/api/cliente/importar', [
        'archivo_excel' => UploadedFile::fake()->createWithContent('clientes.csv', $contenido),
    ], ['Accept' => 'application/json']);

    $respuesta->assertStatus(422)->assertJsonPath('errores.0.fila', 3)->assertJsonCount(2, 'filas');
    expect(Cliente::count())->toBe(0);
});
