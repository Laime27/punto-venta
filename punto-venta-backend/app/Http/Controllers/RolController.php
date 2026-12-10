<?php

namespace App\Http\Controllers;

use App\Http\Requests\RolRequest;
use App\Http\Resources\Rol\RolDetalleResource;
use App\Http\Resources\Rol\RolResource;
use App\Services\RolService;

class RolController extends Controller
{
    public function __construct(protected RolService $rolService) {}

    public function index()
    {
        return response()->json(RolResource::collection($this->rolService->listar()));
    }

    public function listarSelect()
    {
        return response()->json($this->rolService->listarSelect());
    }

    public function permisos()
    {
        return response()->json($this->rolService->listarGruposPermisos());
    }

    public function show(int $id)
    {
        return response()->json(new RolDetalleResource($this->rolService->obtener($id)));
    }

    public function store(RolRequest $request)
    {
        return response()->json(new RolDetalleResource($this->rolService->crear($request->validated())), 201);
    }

    public function update(RolRequest $request, int $id)
    {
        return response()->json(new RolDetalleResource($this->rolService->actualizar($id, $request->validated())));
    }

    public function destroy(int $id)
    {
        $this->rolService->eliminar($id);

        return response()->noContent();
    }
}
