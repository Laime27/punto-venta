<?php

namespace App\Http\Controllers;

use App\Services\Importacion\ContactoImportacionService;
use App\Services\Importacion\ProveedorImportacionService;

class ProveedorImportacionController extends ContactoImportacionController
{
    public function __construct(private readonly ProveedorImportacionService $importacion) {}

    protected function servicio(): ContactoImportacionService
    {
        return $this->importacion;
    }

    protected function nombreArchivo(): string
    {
        return 'proveedores';
    }
}
