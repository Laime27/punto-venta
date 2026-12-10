<?php

namespace App\Http\Controllers;

use App\Http\Requests\OrdenCompraRequest;
use App\Http\Requests\RecibirOrdenCompraRequest;
use App\Http\Resources\OrdenCompra\OrdenCompraResource;
use App\Services\OrdenCompra\OrdenCompraService;
use App\Services\OrdenCompra\RecibirOrdenCompraService;

class OrdenCompraController extends Controller
{
    protected $ordenCompraService;
    protected $recibirOrdenCompraService;

    public function __construct(OrdenCompraService $ordenCompraService, RecibirOrdenCompraService $recibirOrdenCompraService)
    {
        $this->ordenCompraService = $ordenCompraService;
        $this->recibirOrdenCompraService = $recibirOrdenCompraService;
    }

    public function index()
    {
        return response()->json(OrdenCompraResource::paginado($this->ordenCompraService->listarOrdenesCompra()));
    }

    public function store(OrdenCompraRequest $request)
    {
        $ordenCompra = $this->ordenCompraService->crearOrdenCompra($request->validated());
        return response()->json(new OrdenCompraResource($ordenCompra), 201);
    }

    public function update(OrdenCompraRequest $request, $id)
    {
        $ordenCompra = new OrdenCompraResource($this->ordenCompraService->actualizarOrdenCompra($id, $request->validated()));
        return response()->json($ordenCompra, 200);
    }

    public function recibir(RecibirOrdenCompraRequest $request, $id)
    {
        $ordenCompra = new OrdenCompraResource($this->recibirOrdenCompraService->recibir($id, $request->validated()));
        return response()->json($ordenCompra, 200);
    }

    public function anular($id)
    {
        return response()->json(new OrdenCompraResource($this->ordenCompraService->anular($id)));
    }

    public function show($id)
    {
        return response()->json(new OrdenCompraResource($this->ordenCompraService->mostrar($id)));
    }
}
