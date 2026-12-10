<?php

namespace App\Services;

use App\Enums\TipoMovimientoEnum;
use App\Exceptions\BusinessException;
use App\Models\HistorialMovimiento;
use App\Models\Producto;
use App\Models\Unidad;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Http\UploadedFile;
use App\Imports\ProductoImport;
use App\Support\LectorExcel;
use App\Support\Texto;

class ProductoService
{
    private const REGISTROS_QUE_IMPIDEN_ELIMINAR = [
        'comprobanteDetalles' => 'ventas',
        'cotizacionDetalles' => 'cotizaciones',
        'ordenCompraDetalles' => 'órdenes de compra',
        'ajusteInventarioDetalles' => 'ajustes de inventario',
    ];

    public function __construct(
        protected ImagenService $imagenService,
        protected CodigoBarrasService $codigoBarrasService
    ) {}

    public function generarCodigoBarras(): string
    {
        return $this->codigoBarrasService->generar();
    }

    public function listarSelectProducto($search = null)
    {
        $query = Producto::query();

        $query->where('disponible_venta', true);

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->whereContiene('nombre', $search)
                  ->orWhereContiene('codigo_barras', $search);
            });
        }

        return $this->ocultarCosto(
            $query->with('unidad:id,nombre,permite_decimales')->limit(10)->get(['id', 'nombre', 'precio_venta', 'precio_mayoreo','precio_compra', 'stock', 'codigo_barras', 'unidad_id', 'imagen'])
        );
    }

    public function listarProductos($request)
    {
        $query = Producto::with(['categoria:id,nombre', 'unidad:id,nombre,abreviatura,permite_decimales', 'proveedores:id,nombre']);

        if ($request->categoria_id) {
            $query->where('categoria_id', $request->categoria_id);
        }

        if ($request->stock === 'stock_bajo') {
            $query->whereColumn('stock', '<=', 'stock_minimo');
        }

        if ($request->stock === 'stock_normal') {
            $query->whereColumn('stock', '>', 'stock_minimo');
        }
       
        if ($request->filled('disponibilidad')) {
            $query->where('disponible_venta', $request->disponibilidad);
        }

        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->whereContiene('nombre', $request->search)
                  ->orWhereContiene('codigo_barras', $request->search);
            });
        }

        $productos = (clone $query)->orderBy('id', 'desc')->paginate(10);

        $stats = $query->toBase()->selectRaw("
            ROUND(SUM(stock * precio_compra), 2) as total_costo,
            ROUND(SUM(stock * precio_venta), 2) as total_venta,
            ROUND(SUM(stock * (precio_venta - precio_compra)), 2) as utilidad_proyectada
        ")->first();

        $puedeVerCosto = $this->puedeVerCosto();

        return [
            'productos' => $productos,
            'stats' => [
                'total_costo' => $puedeVerCosto ? $stats->total_costo : null,
                'total_venta' => $stats->total_venta,
                'utilidad_proyectada' => $puedeVerCosto ? $stats->utilidad_proyectada : null,
            ],
        ];
    }

    public function crearProducto(array $datos, $imagen = null): Producto
    {
        $proveedores = $datos['proveedores'] ?? [];
        unset($datos['proveedores']);
        $datos = $this->sinCostoSiNoAutorizado($datos);
        $this->validarDatosProducto($datos);

        if ($imagen) {
            $datos['imagen'] = $this->imagenService->guardar($imagen, 'productos');
        }

        $producto = DB::transaction(function () use ($datos, $proveedores) {
            $producto = Producto::create($datos);

            if (blank($producto->codigo_barras)) {
                $producto->update(['codigo_barras' => $this->codigoBarrasService->generar($producto->id)]);
            }

            $this->registrarCambioStock($producto, 0, (float) ($datos['stock'] ?? 0), TipoMovimientoEnum::ARTICULO_CREADO, 'Stock inicial al crear el producto');

            if (!empty($proveedores)) {
                $producto->proveedores()->sync($proveedores);
            }

            return $producto;
        });

        return $producto->load(['categoria:id,nombre', 'unidad:id,nombre,abreviatura,permite_decimales', 'proveedores:id,nombre']);
    }

    public function obtenerPorId(int $id): Producto
    {
        return Producto::with(['categoria:id,nombre', 'unidad:id,nombre,abreviatura,permite_decimales', 'proveedores:id,nombre'])->findOrFail($id);
    }

    public function actualizarProducto(int $id, array $datos, $imagen = null): Producto
    {
        $producto = Producto::findOrFail($id);

        $proveedores = $datos['proveedores'] ?? null;
        unset($datos['proveedores'], $datos['stock']);
        $datos = $this->sinCostoSiNoAutorizado($datos);
        $this->validarDatosProducto($datos, $producto);

        if ($imagen) {
            $datos['imagen'] = $this->imagenService->actualizar($producto->imagen, $imagen, 'productos');
        }

        if (array_key_exists('codigo_barras', $datos) && blank($datos['codigo_barras'])) {
            $datos['codigo_barras'] = $producto->codigo_barras ?: $this->codigoBarrasService->generar($producto->id);
        }

        DB::transaction(function () use ($producto, $datos, $proveedores) {
            $producto->update($datos);

            if ($proveedores !== null) {
                $producto->proveedores()->sync($proveedores);
            }
        });

        return $producto->load(['categoria:id,nombre', 'unidad:id,nombre,abreviatura,permite_decimales', 'proveedores:id,nombre']);
    }

    private function puedeVerCosto(): bool
    {
        return (bool) Auth::user()?->can('producto.ver_costo');
    }

    private function ocultarCosto(Producto|EloquentCollection $productos): Producto|EloquentCollection
    {
        return $this->puedeVerCosto() ? $productos : $productos->makeHidden('precio_compra');
    }

    private function sinCostoSiNoAutorizado(array $datos): array
    {
        if (!$this->puedeVerCosto()) {
            unset($datos['precio_compra']);
        }

        return $datos;
    }

    private function registrarCambioStock(Producto $producto, float $stockAnterior, float $stockNuevo, TipoMovimientoEnum $tipo, string $observacion): void
    {
        $diferencia = round($stockNuevo - $stockAnterior, 2);

        if ($diferencia == 0) return;

        HistorialMovimiento::create([
            'producto_id' => $producto->id,
            'user_id' => Auth::id() ?? 1,
            'tipo_movimiento_id' => $tipo->value,
            'operacion' => $diferencia > 0 ? '+' : '-',
            'cantidad' => abs($diferencia),
            'stock_anterior' => $stockAnterior,
            'stock_actual' => $stockNuevo,
            'observacion' => $observacion,
            'fecha_emision' => now(),
        ]);
    }

    public function eliminarProducto(int $id): void
    {
        $producto = Producto::findOrFail($id);

        $registros = collect(self::REGISTROS_QUE_IMPIDEN_ELIMINAR)
            ->filter(fn (string $etiqueta, string $relacion) => $producto->{$relacion}()->exists());

        if ($registros->isNotEmpty()) {
            throw new BusinessException("No se puede eliminar {$producto->nombre} porque tiene {$registros->join(', ', ' y ')}. Quítalo de la venta para dejar de ofrecerlo.");
        }

        $producto->delete();
    }

    private function validarDatosProducto(array $datos, ?Producto $producto = null): void
    {
        $costo = (float) ($datos['precio_compra'] ?? $producto?->precio_compra ?? 0);
        $precioVenta = (float) ($datos['precio_venta'] ?? $producto?->precio_venta ?? 0);

        if ($precioVenta < $costo) {
            throw new BusinessException('El precio de venta no puede ser menor al precio de costo.');
        }

        $stock = (float) ($datos['stock'] ?? 0);
        $unidad = Unidad::find($datos['unidad_id'] ?? $producto?->unidad_id);

        if ($unidad && !$unidad->permite_decimales && floor($stock) !== $stock) {
            throw new BusinessException("La unidad {$unidad->nombre} no permite stock con decimales.");
        }
    }

    public function importarProductos(UploadedFile $archivo, int $userId): array
    {
        $filas = $this->leerFilasExcel($archivo);

        if (empty($filas)) {
            return [
                'exito'   => false,
                'mensaje' => 'El archivo no contiene productos para importar.',
                'errores' => [],
                'filas'   => [],
            ];
        }

        $resultado = $this->importarFilasProductos($filas, $userId);

        if (! $resultado['exito']) {
            $resultado['mensaje'] = 'No se importó ningún producto debido a errores en el archivo. Corrija los errores e intente nuevamente.';
            $resultado['filas'] = $filas;
        }

        return $resultado;
    }

    public function importarFilasProductos(array $filas, int $userId): array
    {
        $import = new ProductoImport($userId);
        $filas = array_map(fn (array $fila) => $this->normalizarFilaImportacion($fila), $filas);
        $errores = $this->validarFilasImportacion($filas, $import);

        if (!empty($errores)) {
            return [
                'exito'   => false,
                'mensaje' => 'Aún hay errores en los datos. Corrija las celdas marcadas e intente nuevamente.',
                'errores' => $errores,
            ];
        }

        DB::transaction(function () use ($filas, $import) {
            foreach ($filas as $fila) {
                $import->model($fila);
            }
        });

        return [
            'exito'   => true,
            'mensaje' => 'Productos importados correctamente',
        ];
    }

    private function validarFilasImportacion(array $filas, ProductoImport $import): array
    {
        $errores = [];
        $codigosVistos = [];
        $nombresVistos = [];

        foreach ($filas as $fila) {
            $validator = Validator::make(
                $fila,
                $import->rules(),
                $import->customValidationMessages(),
                $import->customValidationAttributes()
            );

            foreach ($validator->errors()->messages() as $campo => $mensajes) {
                $errores[] = [
                    'fila'    => $fila['fila'],
                    'campo'   => $campo,
                    'errores' => $mensajes,
                ];
            }

            $codigo = (string) ($fila['codigo_barras'] ?? '');
            if ($codigo !== '') {
                if (isset($codigosVistos[$codigo])) {
                    $errores[] = [
                        'fila'    => $fila['fila'],
                        'campo'   => 'codigo_barras',
                        'errores' => ["El código de barras está repetido en la fila {$codigosVistos[$codigo]} del archivo."],
                    ];
                } else {
                    $codigosVistos[$codigo] = $fila['fila'];
                }
            }

            $nombre = (string) ($fila['nombre'] ?? '');
            if ($nombre === '') {
                continue;
            }

            $claveNombre = Str::lower(Str::ascii($nombre));

            if (isset($nombresVistos[$claveNombre])) {
                $errores[] = [
                    'fila'    => $fila['fila'],
                    'campo'   => 'nombre',
                    'errores' => ["El nombre está repetido en la fila {$nombresVistos[$claveNombre]} del archivo."],
                ];
                continue;
            }
            $nombresVistos[$claveNombre] = $fila['fila'];

            $otroProducto = $this->productoConMismoNombre($nombre, $codigo);
            if ($otroProducto) {
                $errores[] = [
                    'fila'    => $fila['fila'],
                    'campo'   => 'nombre',
                    'errores' => ["Ya existe otro producto con este nombre (código {$otroProducto->codigo_barras})."],
                ];
            }
        }

        return $errores;
    }

    private function productoConMismoNombre(string $nombre, string $codigo): ?Producto
    {
        if ($codigo === '') {
            return null;
        }

        return Producto::where('nombre', $nombre)
            ->where(fn ($q) => $q->whereNull('codigo_barras')->orWhere('codigo_barras', '!=', $codigo))
            ->first();
    }

    private function normalizarFilaImportacion(array $fila): array
    {
        foreach (['nombre', 'categoria', 'unidad', 'codigo_barras', 'descripcion'] as $campo) {
            if (!isset($fila[$campo]) || !is_string($fila[$campo])) {
                continue;
            }

            $fila[$campo] = $campo === 'descripcion'
                ? (trim($fila[$campo]) ?: null)
                : Texto::compactar($fila[$campo]);
        }

        return $fila;
    }

    private function leerFilasExcel(UploadedFile $archivo): array
    {
        return array_map(fn (array $fila) => $this->normalizarFilaImportacion($fila), LectorExcel::leerFilas($archivo));
    }
}
