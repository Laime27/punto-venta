<?php

namespace App\Exports;

use App\Services\Importacion\ContactoImportacionService;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;

class ContactoExport implements FromArray, WithHeadings, ShouldAutoSize
{
    public function __construct(private readonly array $filas)
    {
    }

    public function array(): array
    {
        return $this->filas;
    }

    public function headings(): array
    {
        return ContactoImportacionService::CAMPOS;
    }
}
