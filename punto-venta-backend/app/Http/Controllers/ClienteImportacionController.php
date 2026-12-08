<?php

namespace App\Http\Controllers;

use App\Services\Importacion\ClienteImportacionService;
use App\Services\Importacion\ContactoImportacionService;

class ClienteImportacionController extends ContactoImportacionController
{
    public function __construct(private readonly ClienteImportacionService $importacion) {}

    protected function servicio(): ContactoImportacionService
    {
        return $this->importacion;
    }

    protected function nombreArchivo(): string
    {
        return 'clientes';
    }
}
