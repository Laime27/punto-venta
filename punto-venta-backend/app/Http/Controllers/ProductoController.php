<?php

namespace App\Http\Controllers;

use App\Exports\ProductoExport;
use App\Http\Requests\ImportarFilasRequest;
use App\Http\Requests\ProductoRequest;
use App\Http\Resources\ProductoResource;
use App\Services\ProductoService;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;

class ProductoController extends Controller
{
    public function __construct(protected ProductoService $productoService) {}

    public function index(Request $request)
    {
        $listado = $this->productoService->listarProductos($request);

        return response()->json([
            'productos' => ProductoResource::paginado($listado['productos']),
            'stats' => $listado['stats'],
        ]);
    }

    public function listarSelect(Request $request)
    {
        $productos = $this->productoService->listarSelectProducto($request->query('search'));

        return response()->json($productos);
    }

    public function generarCodigo()
    {
        return response()->json(['codigo_barras' => $this->productoService->generarCodigoBarras()]);
    }

    public function store(ProductoRequest $request)
    {
        $producto = $this->productoService->crearProducto(
            $request->validated(),
            $request->file('imagen')
        );

        return response()->json(new ProductoResource($producto), 201);
    }

    public function show(int $id)
    {
        return response()->json(new ProductoResource($this->productoService->obtenerPorId($id)));
    }

    public function update(ProductoRequest $request, int $id)
    {
        $producto = $this->productoService->actualizarProducto($id, $request->validated(), $request->file('imagen'));

        return response()->json(new ProductoResource($producto));
    }

    public function destroy(int $id)
    {
        $this->productoService->eliminarProducto($id);

        return response()->noContent();
    }

    public function exportar()
    {
        return Excel::download(ProductoExport::productos(), 'productos.xlsx');
    }

    public function plantilla()
    {
        return Excel::download(ProductoExport::plantilla(), 'plantilla_productos.xlsx');
    }

    public function importar(Request $request)
    {
        $request->validate([
            'archivo_excel' => 'required|mimes:xlsx,xls,csv',
        ]);

        $resultado = $this->productoService->importarProductos($request->file('archivo_excel'), auth()->id());

        if (! $resultado['exito']) {
            return response()->json([
                'mensaje' => $resultado['mensaje'],
                'errores' => $resultado['errores'],
                'filas'   => $resultado['filas'],
            ], 422);
        }

        return response()->json(['mensaje' => $resultado['mensaje']], 200);
    }

    public function importarFilas(ImportarFilasRequest $request)
    {
        $resultado = $this->productoService->importarFilasProductos($request->input('filas'), auth()->id());

        if (! $resultado['exito']) {
            return response()->json([
                'mensaje' => $resultado['mensaje'],
                'errores' => $resultado['errores'],
            ], 422);
        }

        return response()->json(['mensaje' => $resultado['mensaje']], 200);
    }
}
