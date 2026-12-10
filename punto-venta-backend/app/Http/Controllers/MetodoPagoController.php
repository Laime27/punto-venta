<?php

namespace App\Http\Controllers;

use App\Http\Requests\MetodoPagoRequest;
use App\Http\Resources\MetodoPagoResource;
use App\Services\MetodoPagoService;
use Illuminate\Http\Request;

class MetodoPagoController extends Controller
{
    public function __construct(protected MetodoPagoService $metodoPagoService) {}

    public function index(Request $request)
    {
        $metodos = $this->metodoPagoService->listarMetodoPago($request->query('search') ?? '');
        return response()->json(MetodoPagoResource::paginado($metodos));
    }

    public function listarTodos()
    {
        return response()->json(MetodoPagoResource::collection($this->metodoPagoService->listarTodos()));
    }

    public function store(MetodoPagoRequest $request)
    {
        $metodo = $this->metodoPagoService->crearMetodoPago($request->validated());
        return response()->json(new MetodoPagoResource($metodo), 201);
    }

    public function show(int $id)
    {
        return response()->json(new MetodoPagoResource($this->metodoPagoService->obtenerPorId($id)));
    }

    public function update(MetodoPagoRequest $request, int $id)
    {
        $metodo = $this->metodoPagoService->actualizarMetodoPago($id, $request->validated());
        return response()->json(new MetodoPagoResource($metodo));
    }

    public function cambiarEstado(int $id)
    {
        return response()->json($this->metodoPagoService->cambiarEstado($id));
    }
}
