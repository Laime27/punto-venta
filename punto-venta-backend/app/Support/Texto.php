<?php

namespace App\Support;

class Texto
{
    public static function compactar(mixed $valor): ?string
    {
        if (blank($valor)) {
            return null;
        }

        $texto = trim(preg_replace('/[\s\x{00A0}]+/u', ' ', (string) $valor));

        return $texto === '' ? null : $texto;
    }

    public static function compactarCampos(array $datos): array
    {
        return array_map(fn ($valor) => self::compactar($valor), $datos);
    }
}
