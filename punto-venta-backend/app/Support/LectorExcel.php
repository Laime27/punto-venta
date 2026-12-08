<?php

namespace App\Support;

use App\Imports\LecturaImport;
use Illuminate\Http\UploadedFile;
use Maatwebsite\Excel\Facades\Excel;

class LectorExcel
{
    private const PRIMERA_FILA_DE_DATOS = 2;

    public static function leerFilas(UploadedFile $archivo): array
    {
        $hoja = Excel::toArray(new LecturaImport, $archivo)[0] ?? [];

        return collect($hoja)
            ->map(fn (array $fila, int $indice) => ['fila' => $indice + self::PRIMERA_FILA_DE_DATOS]
                + array_map(fn ($valor) => self::enteroSiEsExacto($valor), $fila))
            ->filter(fn (array $fila) => collect($fila)->except('fila')->contains(fn ($valor) => !blank($valor)))
            ->values()
            ->all();
    }

    private static function enteroSiEsExacto(mixed $valor): mixed
    {
        return is_float($valor) && floor($valor) == $valor ? (int) $valor : $valor;
    }
}
