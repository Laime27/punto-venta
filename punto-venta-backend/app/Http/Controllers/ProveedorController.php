<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProveedorRequest;
use App\Http\Resources\ProveedorResource;
use App\Services\ProveedorService;
use Illuminate\Http\Request;

class ProveedorController extends Controller
{
    public function __construct(protected ProveedorService $proveedorService) {}

    public function index(Request $request)
    {
        return response()->json(ProveedorResource::paginado($this->proveedorService->listarProveedor($request)));
    }

    public function listarSelect(Request $request)
    {
        return response()->json($this->proveedorService->listarSelect($request->query('search')));
    }

    public function store(ProveedorRequest $request)
    {
        $proveedor = $this->proveedorService->crearProveedor($request->validated());
        return response()->json(new ProveedorResource($proveedor), 201);
    }

    public function show(int $id)
    {
        return response()->json(new ProveedorResource($this->proveedorService->obtenerPorId($id)));
    }

    public function update(ProveedorRequest $request, int $id)
    {
        $proveedor = $this->proveedorService->actualizarProveedor($id, $request->validated());
        return response()->json(new ProveedorResource($proveedor));
    }

    public function destroy(int $id)
    {
        $this->proveedorService->eliminarProveedor($id);
        return response()->noContent();
    }
}
