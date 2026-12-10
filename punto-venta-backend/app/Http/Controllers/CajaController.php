<?php

namespace App\Http\Controllers;

use App\Http\Requests\AbrirCajaRequest;
use App\Http\Requests\CerrarCajaRequest;
use App\Http\Requests\MovimientoCajaRequest;
use App\Http\Resources\Caja\CajaResource;
use App\Http\Resources\Caja\MovimientoCajaResource;
use App\Services\Caja\CajaService;
use App\Services\Caja\MovimientoCajaService;
use Illuminate\Http\Request;

class CajaController extends Controller
{
    public function __construct(
        protected CajaService $cajaService,
        protected MovimientoCajaService $movimientoCajaService
    ) {}

    public function index(Request $request)
    {
        return response()->json(CajaResource::paginado($this->cajaService->listar($request)));
    }

    public function show(int $id)
    {
        $detalle = $this->cajaService->mostrar($id);

        return response()->json([
            'caja' => new CajaResource($detalle['caja']),
            'resumen' => $detalle['resumen'],
        ]);
    }

    public function estadoActual()
    {
        $caja = $this->cajaService->obtenerCajaActiva();

        return response()->json([
            'activa' => (bool) $caja,
            'caja_id' => $caja?->id,
        ]);
    }

    public function abrir(AbrirCajaRequest $request)
    {
        $caja = $this->cajaService->abrir($request->validated());

        return response()->json(new CajaResource($caja), 201);
    }

    public function cerrar(CerrarCajaRequest $request, int $id)
    {
        $resultado = $this->cajaService->cerrar($id, $request->validated());

        return response()->json([
            'caja' => new CajaResource($resultado['caja']),
            'resumen' => $resultado['resumen'],
        ]);
    }

    public function resumen(int $id)
    {
        return response()->json($this->cajaService->obtenerResumen($id));
    }

    public function registrarMovimiento(MovimientoCajaRequest $request)
    {
        $movimiento = $this->movimientoCajaService->registrar($request->validated());

        return response()->json(new MovimientoCajaResource($movimiento), 201);
    }

    public function listarMovimientos(Request $request, int $id)
    {
        $movimientos = $this->movimientoCajaService->listarPorCaja($id, $request->query('tipo'));

        return response()->json(MovimientoCajaResource::collection($movimientos));
    }
}
