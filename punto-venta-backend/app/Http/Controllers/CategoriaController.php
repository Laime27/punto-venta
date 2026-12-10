<?php

namespace App\Http\Controllers;

use App\Http\Requests\CategoriaRequest;
use App\Http\Resources\CategoriaResource;
use App\Services\CategoriaService;
use Illuminate\Http\Request;

class CategoriaController extends Controller
{
    public function __construct(protected CategoriaService $categoriaService) {}

    public function index(Request $request)
    {
        return response()->json(CategoriaResource::paginado($this->categoriaService->listarCategoria($request)));
    }

    public function listarSelect(Request $request)
    {
        return response()->json($this->categoriaService->listarSelect($request->query('search')));
    }

    public function store(CategoriaRequest $request)
    {
        $categoria = $this->categoriaService->crearCategoria($request->validated());
        return response()->json(new CategoriaResource($categoria), 201);
    }

    public function show(int $id)
    {
        return response()->json(new CategoriaResource($this->categoriaService->obtenerPorId($id)));
    }

    public function update(CategoriaRequest $request, int $id)
    {
        $categoria = $this->categoriaService->actualizarCategoria($id, $request->validated());
        return response()->json(new CategoriaResource($categoria));
    }

    public function destroy(int $id)
    {
        $this->categoriaService->eliminarCategoria($id);
        return response()->noContent();
    }
}
