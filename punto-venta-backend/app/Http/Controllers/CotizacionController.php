<?php

namespace App\Http\Controllers;

use App\Http\Requests\CotizacionRequest;
use App\Http\Requests\FiltroCotizacionRequest;
use App\Http\Resources\Cotizacion\CotizacionResource;
use App\Services\CotizacionService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;

class CotizacionController extends Controller
{
    protected $cotizacionService;

    public function __construct(CotizacionService $cotizacionService)
    {
        $this->cotizacionService = $cotizacionService;
    }

    public function index(FiltroCotizacionRequest $request)
    {
        return response()->json(CotizacionResource::paginado($this->cotizacionService->listarCotizaciones($request->validated())));
    }

    public function store(CotizacionRequest $request)
    {
        $cotizacion = $this->cotizacionService->crearCotizacion($request->validated());
        return response()->json(new CotizacionResource($cotizacion), 201);
    }

    public function show($id)
    {
        return response()->json(new CotizacionResource($this->cotizacionService->mostrar($id)));
    }

    public function update(CotizacionRequest $request, $id)
    {
        $cotizacion = new CotizacionResource($this->cotizacionService->actualizarCotizacion($id, $request->validated()));
        return response()->json($cotizacion, 200);
    }

    public function destroy($id)
    {
        $this->cotizacionService->eliminar($id);
        return response()->noContent();
    }

    public function cambiarEstado(Request $request, $id)
    {
        $request->validate([
            'estado' => 'required|string',
            'motivo_rechazo' => 'nullable|string'
        ]);

        $cotizacion = new CotizacionResource($this->cotizacionService->cambiarEstado($id, $request->estado, $request->motivo_rechazo));
        return response()->json($cotizacion, 200);
    }

    public function paraVenta($id)
    {
        return response()->json($this->cotizacionService->prepararParaVenta((int) $id));
    }

    public function generarPdf($id)
    {
        $cotizacion = $this->cotizacionService->mostrar($id);
        
        $pdf = Pdf::loadView('pdf.cotizacion', compact('cotizacion'));
        
        return $pdf->stream('Cotizacion_'.$cotizacion->id.'.pdf');
    }
}
