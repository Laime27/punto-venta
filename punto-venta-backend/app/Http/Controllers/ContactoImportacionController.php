<?php

namespace App\Http\Controllers;

use App\Exports\ContactoExport;
use App\Http\Requests\ImportarArchivoRequest;
use App\Http\Requests\ImportarFilasRequest;
use App\Services\Importacion\ContactoImportacionService;
use Illuminate\Http\JsonResponse;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

abstract class ContactoImportacionController extends Controller
{
    abstract protected function servicio(): ContactoImportacionService;

    abstract protected function nombreArchivo(): string;

    public function exportar(): BinaryFileResponse
    {
        return Excel::download(new ContactoExport($this->servicio()->exportar()), "{$this->nombreArchivo()}.xlsx");
    }

    public function plantilla(): BinaryFileResponse
    {
        return Excel::download(new ContactoExport($this->servicio()->ejemplos()), "plantilla_{$this->nombreArchivo()}.xlsx");
    }

    public function importar(ImportarArchivoRequest $request): JsonResponse
    {
        return $this->responder($this->servicio()->importarArchivo($request->file('archivo_excel')));
    }

    public function importarFilas(ImportarFilasRequest $request): JsonResponse
    {
        return $this->responder($this->servicio()->importarFilas($request->input('filas')));
    }

    private function responder(array $resultado): JsonResponse
    {
        $exito = $resultado['exito'];
        unset($resultado['exito']);

        return response()->json($resultado, $exito ? 200 : 422);
    }
}
