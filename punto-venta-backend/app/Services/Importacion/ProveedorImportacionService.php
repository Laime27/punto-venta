<?php

namespace App\Services\Importacion;

use App\Models\Proveedor;

class ProveedorImportacionService extends ContactoImportacionService
{
    protected function modelo(): string
    {
        return Proveedor::class;
    }

    protected function singular(): string
    {
        return 'proveedor';
    }

    protected function plural(): string
    {
        return 'proveedores';
    }

    public function ejemplos(): array
    {
        return [
            ['Distribuidora Gloria', 'ventas@gloria.com.pe', '01 470 7170', 'Av. República de Panamá 2461, La Victoria', 'Visita los lunes'],
            ['Mayorista Santa Anita', null, '+51 912 345 678', 'Mercado Mayorista, Santa Anita', null],
        ];
    }
}
