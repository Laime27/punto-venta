<?php

namespace App\Support;

use Illuminate\Database\Query\Builder;
use Pdo\Sqlite;

class BusquedaTexto
{
    private const FUNCION_SQLITE = 'sin_tildes';

    private const EQUIVALENCIAS = [
        'á' => 'a', 'à' => 'a', 'ä' => 'a', 'â' => 'a',
        'é' => 'e', 'è' => 'e', 'ë' => 'e', 'ê' => 'e',
        'í' => 'i', 'ì' => 'i', 'ï' => 'i', 'î' => 'i',
        'ó' => 'o', 'ò' => 'o', 'ö' => 'o', 'ô' => 'o',
        'ú' => 'u', 'ù' => 'u', 'ü' => 'u', 'û' => 'u',
        'ñ' => 'n',
    ];

    public static function normalizar(?string $texto): string
    {
        return strtr(mb_strtolower($texto ?? ''), self::EQUIVALENCIAS);
    }

    public static function filtrar(Builder $consulta, string $columna, string $texto, string $union = 'and'): Builder
    {
        if ($consulta->getConnection()->getDriverName() !== 'sqlite') {
            return $consulta->where($columna, 'like', "%{$texto}%", $union);
        }

        self::registrarFuncionSqlite($consulta);

        $columnaSql = $consulta->getGrammar()->wrap($columna);
        $patron = '%' . self::normalizar($texto) . '%';

        return $consulta->whereRaw(self::FUNCION_SQLITE . "({$columnaSql}) like ?", [$patron], $union);
    }

    private static function registrarFuncionSqlite(Builder $consulta): void
    {
        $pdo = $consulta->getConnection()->getPdo();
        $normalizar = fn (?string $valor) => self::normalizar($valor);

        if ($pdo instanceof Sqlite) {
            $pdo->createFunction(self::FUNCION_SQLITE, $normalizar, 1, Sqlite::DETERMINISTIC);

            return;
        }

        $pdo->sqliteCreateFunction(self::FUNCION_SQLITE, $normalizar, 1);
    }
}
