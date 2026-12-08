<?php

namespace App\Services\Importacion;

use App\Rules\Telefono;
use App\Support\BusquedaTexto;
use App\Support\LectorExcel;
use App\Support\Texto;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

abstract class ContactoImportacionService
{
    public const CAMPOS = ['nombre', 'correo', 'telefono', 'direccion', 'nota'];

    abstract protected function modelo(): string;

    abstract protected function singular(): string;

    abstract protected function plural(): string;

    abstract public function ejemplos(): array;

    protected function esReservado(Model $registro): bool
    {
        return false;
    }

    public function exportar(): array
    {
        return $this->modelo()::query()
            ->orderBy('nombre')
            ->get()
            ->reject(fn (Model $registro) => $this->esReservado($registro))
            ->map(fn (Model $registro) => array_map(fn (string $campo) => $registro->{$campo}, self::CAMPOS))
            ->values()
            ->all();
    }

    public function importarArchivo(UploadedFile $archivo): array
    {
        $filas = LectorExcel::leerFilas($archivo);

        if (empty($filas)) {
            return $this->fallo("El archivo no contiene {$this->plural()} para importar.", [], []);
        }

        $resultado = $this->importarFilas($filas);

        if ($resultado['exito']) {
            return $resultado;
        }

        return $this->fallo(
            "No se importó ningún {$this->singular()} debido a errores en el archivo. Corrija los errores e intente nuevamente.",
            $resultado['errores'],
            array_map(fn (array $fila) => $this->normalizar($fila), $filas)
        );
    }

    public function importarFilas(array $filas): array
    {
        $filas = array_map(fn (array $fila) => $this->normalizar($fila), $filas);
        $existentes = $this->modelo()::query()->get();
        $errores = $this->validar($filas, $existentes);

        if (!empty($errores)) {
            return $this->fallo('Aún hay errores en los datos. Corrija las celdas marcadas e intente nuevamente.', $errores);
        }

        DB::transaction(function () use ($filas, $existentes) {
            foreach ($filas as $fila) {
                $this->guardar($fila, $existentes);
            }
        });

        return [
            'exito' => true,
            'mensaje' => ucfirst($this->plural()) . ' importados correctamente',
        ];
    }

    private function normalizar(array $fila): array
    {
        $normalizada = ['fila' => $fila['fila']];

        foreach (self::CAMPOS as $campo) {
            $normalizada[$campo] = $campo === 'nota'
                ? (trim((string) ($fila[$campo] ?? '')) ?: null)
                : Texto::compactar($fila[$campo] ?? null);
        }

        $normalizada['correo'] = $normalizada['correo'] ? mb_strtolower($normalizada['correo']) : null;

        return $normalizada;
    }

    private function validar(array $filas, Collection $existentes): array
    {
        $errores = [];
        $porNombre = $existentes->keyBy(fn (Model $registro) => $this->clave($registro->nombre));
        $porCorreo = $existentes
            ->filter(fn (Model $registro) => filled($registro->correo))
            ->keyBy(fn (Model $registro) => mb_strtolower($registro->correo));
        $nombresVistos = [];
        $correosVistos = [];

        foreach ($filas as $fila) {
            $agregarError = function (string $campo, string $mensaje) use (&$errores, $fila) {
                $errores[] = ['fila' => $fila['fila'], 'campo' => $campo, 'errores' => [$mensaje]];
            };

            $validador = Validator::make($fila, $this->reglas(), $this->mensajes());

            foreach ($validador->errors()->messages() as $campo => $mensajes) {
                $errores[] = ['fila' => $fila['fila'], 'campo' => $campo, 'errores' => $mensajes];
            }

            $correo = $fila['correo'];

            if ($correo !== null && isset($correosVistos[$correo])) {
                $agregarError('correo', "El correo está repetido en la fila {$correosVistos[$correo]} del archivo.");
            } elseif ($correo !== null) {
                $correosVistos[$correo] = $fila['fila'];
            }

            if ($fila['nombre'] === null) {
                continue;
            }

            $clave = $this->clave($fila['nombre']);

            if (isset($nombresVistos[$clave])) {
                $agregarError('nombre', "El nombre está repetido en la fila {$nombresVistos[$clave]} del archivo.");
                continue;
            }

            $nombresVistos[$clave] = $fila['fila'];
            $mismoNombre = $porNombre->get($clave);
            $mismoCorreo = $correo !== null ? $porCorreo->get($correo) : null;

            if ($mismoNombre && $this->esReservado($mismoNombre)) {
                $agregarError('nombre', 'Este nombre está reservado por el sistema.');
            } elseif ($mismoNombre && $mismoCorreo && $mismoNombre->isNot($mismoCorreo)) {
                $agregarError('nombre', "Ya existe otro {$this->singular()} con este nombre; el correo pertenece a {$mismoCorreo->nombre}.");
            } elseif ($mismoNombre && !$mismoCorreo && $correo !== null && filled($mismoNombre->correo)) {
                $agregarError('nombre', "Ya existe un {$this->singular()} con este nombre y el correo {$mismoNombre->correo}.");
            }
        }

        return $errores;
    }

    private function guardar(array $fila, Collection $existentes): void
    {
        $datos = collect($fila)->only(self::CAMPOS)->reject(fn ($valor) => $valor === null)->all();
        $registro = $this->buscarExistente($fila, $existentes);

        if ($registro) {
            $mismoNombre = $this->clave($registro->nombre) === $this->clave($fila['nombre']);
            $registro->update($mismoNombre ? collect($datos)->except('nombre')->all() : $datos);

            return;
        }

        $existentes->push($this->modelo()::create($datos));
    }

    private function buscarExistente(array $fila, Collection $existentes): ?Model
    {
        $porCorreo = $fila['correo'] === null
            ? null
            : $existentes->first(fn (Model $registro) => mb_strtolower((string) $registro->correo) === $fila['correo']);

        $clave = $this->clave($fila['nombre']);

        return $porCorreo ?? $existentes->first(fn (Model $registro) => $this->clave($registro->nombre) === $clave);
    }

    private function clave(?string $nombre): string
    {
        return BusquedaTexto::normalizar(Texto::compactar($nombre) ?? '');
    }

    private function reglas(): array
    {
        return [
            'nombre' => ['required', 'string', 'max:255'],
            'correo' => ['nullable', 'email:filter', 'max:255'],
            'telefono' => ['nullable', 'string', new Telefono],
            'direccion' => ['nullable', 'string', 'max:255'],
            'nota' => ['nullable', 'string', 'max:255'],
        ];
    }

    private function mensajes(): array
    {
        return [
            'nombre.required' => "El nombre del {$this->singular()} es obligatorio.",
            'nombre.max' => 'El nombre no debe superar los 255 caracteres.',
            'correo.email' => 'El correo no tiene un formato válido.',
            'correo.max' => 'El correo no debe superar los 255 caracteres.',
            'direccion.max' => 'La dirección no debe superar los 255 caracteres.',
            'nota.max' => 'La nota no debe superar los 255 caracteres.',
        ];
    }

    private function fallo(string $mensaje, array $errores, ?array $filas = null): array
    {
        $resultado = ['exito' => false, 'mensaje' => $mensaje, 'errores' => $errores];

        return $filas === null ? $resultado : $resultado + ['filas' => $filas];
    }
}
