<?php

namespace App\Http\Controllers;

use App\Http\Requests\AjusteInventarioRequest;
use App\Http\Resources\AjusteInventario\AjusteInventarioResource;
use App\Services\AjusteInventarioService;
use Illuminate\Http\Request;

class AjusteInventarioController extends Controller
{
    public function __construct(protected AjusteInventarioService $ajusteInventarioService) {}

    public function index(Request $request)
    {
        return response()->json(AjusteInventarioResource::paginado($this->ajusteInventarioService->listarAjustes($request)));
    }

    public function store(AjusteInventarioRequest $request)
    {
        $ajuste = $this->ajusteInventarioService->crearAjuste($request->validated());

        return response()->json(new AjusteInventarioResource($ajuste), 201);
    }

    public function show(int $id)
    {
        return response()->json(new AjusteInventarioResource($this->ajusteInventarioService->mostrar($id)));
    }
}
