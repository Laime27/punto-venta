<?php

use App\Models\Cliente;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    Cliente::insert([
        ['nombre' => 'María Castillo Huamán'],
        ['nombre' => 'José Ñahui Peña'],
        ['nombre' => 'Pedro Flores'],
    ]);
});

function nombresEncontrados(string $texto): array
{
    return Cliente::whereContiene('nombre', $texto)->pluck('nombre')->all();
}

it('encuentra nombres con tilde al buscar sin tilde', function () {
    expect(nombresEncontrados('maria'))->toBe(['María Castillo Huamán'])
        ->and(nombresEncontrados('huaman'))->toBe(['María Castillo Huamán']);
});

it('encuentra nombres sin tilde al buscar con tilde', function () {
    expect(nombresEncontrados('flóres'))->toBe(['Pedro Flores']);
});

it('no distingue mayúsculas ni la letra ñ', function () {
    expect(nombresEncontrados('ÑAHUI'))->toBe(['José Ñahui Peña'])
        ->and(nombresEncontrados('pena'))->toBe(['José Ñahui Peña']);
});

it('combina condiciones con orWhereContiene', function () {
    $nombres = Cliente::whereContiene('nombre', 'jose')->orWhereContiene('nombre', 'pedro')->pluck('nombre')->all();

    expect($nombres)->toBe(['José Ñahui Peña', 'Pedro Flores']);
});

it('no devuelve resultados cuando el texto no coincide', function () {
    expect(nombresEncontrados('zzz'))->toBe([]);
});
