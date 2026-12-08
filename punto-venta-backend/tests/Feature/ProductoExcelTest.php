<?php

use App\Exports\ProductoExport;
use App\Models\Producto;
use App\Models\Rol;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use Illuminate\Testing\TestResponse;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

uses(RefreshDatabase::class);

function leerDescarga(TestResponse $respuesta): Worksheet
{
    return IOFactory::load($respuesta->baseResponse->getFile()->getPathname())->getActiveSheet();
}

it('no deja descargar la plantilla de productos sin iniciar sesion', function () {
    $this->getJson('/api/producto/plantilla')->assertUnauthorized();
});

it('descarga la plantilla con las columnas de importacion y el codigo de barras como texto', function () {
    $this->actingAs(User::factory()->create()->assignRole(Rol::findOrCreate(Rol::ADMINISTRADOR)));

    $hoja = leerDescarga($this->get('/api/producto/plantilla')->assertOk());

    expect($hoja->rangeToArray('A1:K1')[0])->toBe(ProductoExport::COLUMNAS)
        ->and($hoja->getCell('H3')->getValue())->toBe('0200000000001')
        ->and($hoja->getCell('H3')->getDataType())->toBe(DataType::TYPE_STRING)
        ->and($hoja->getCell('C2')->getDataType())->toBe(DataType::TYPE_NUMERIC);
});

it('exporta los productos con el codigo de barras como texto', function () {
    $this->actingAs(User::factory()->create()->assignRole(Rol::findOrCreate(Rol::ADMINISTRADOR)));
    Producto::create(['nombre' => 'Galleta Soda', 'precio_venta' => 1.5, 'codigo_barras' => '0077501234567']);

    $hoja = leerDescarga($this->get('/api/producto/exportar')->assertOk());

    expect($hoja->getCell('A2')->getValue())->toBe('Galleta Soda')
        ->and($hoja->getCell('H2')->getValue())->toBe('0077501234567');
});
