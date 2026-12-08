<?php

namespace App\Exports;

use App\Models\Producto;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithCustomValueBinder;
use Maatwebsite\Excel\Concerns\WithHeadings;
use PhpOffice\PhpSpreadsheet\Cell\Cell;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Cell\DefaultValueBinder;

class ProductoExport extends DefaultValueBinder implements FromArray, WithHeadings, ShouldAutoSize, WithCustomValueBinder
{
    public const COLUMNAS = [
        'nombre',
        'descripcion',
        'precio_compra',
        'precio_venta',
        'precio_mayoreo',
        'stock',
        'stock_minimo',
        'codigo_barras',
        'categoria',
        'unidad',
        'disponible_venta',
    ];

    private const EJEMPLOS = [
        ['Coca Cola 600ml', 'Refresco de cola', 12.50, 15.00, 14.00, 100, 20, '7501055300075', 'Bebidas', 'Unidad', 1],
        ['Tomate', 'Tomate fresco a granel', 2.50, 4.00, 3.50, 50, 5, '0200000000001', 'Verduras', 'Kilogramo', 1],
    ];

    public function __construct(private readonly array $filas)
    {
    }

    public static function productos(): self
    {
        return new self(
            Producto::with(['categoria:id,nombre', 'unidad:id,nombre'])->get()->map(fn (Producto $producto) => [
                $producto->nombre,
                $producto->descripcion,
                $producto->precio_compra,
                $producto->precio_venta,
                $producto->precio_mayoreo,
                $producto->stock,
                $producto->stock_minimo,
                $producto->codigo_barras,
                $producto->categoria?->nombre,
                $producto->unidad?->nombre,
                $producto->disponible_venta ? 1 : 0,
            ])->all()
        );
    }

    public static function plantilla(): self
    {
        return new self(self::EJEMPLOS);
    }

    public function array(): array
    {
        return $this->filas;
    }

    public function headings(): array
    {
        return self::COLUMNAS;
    }

    public function bindValue(Cell $cell, mixed $value): bool
    {
        if ($value !== null && $cell->getColumn() === self::columnaCodigoBarras()) {
            $cell->setValueExplicit((string) $value, DataType::TYPE_STRING);
            return true;
        }

        return parent::bindValue($cell, $value);
    }

    private static function columnaCodigoBarras(): string
    {
        return Coordinate::stringFromColumnIndex(array_search('codigo_barras', self::COLUMNAS) + 1);
    }
}
