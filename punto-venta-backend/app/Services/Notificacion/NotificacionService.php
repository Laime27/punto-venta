<?php

namespace App\Services\Notificacion;

use App\Models\Notificacion;
use App\Models\Producto;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class NotificacionService
{
    private const LIMITE = 50;
    private const FILAS_POR_BLOQUE = 200;
    private const TABLA_USUARIO = 'notificacion_usuario';
    private const SUFIJO_KARDEX = '/kardex';
    private const PERMISO_KARDEX = 'inventario.movimientos';
    private const URL_PRODUCTOS = '/producto';
    private const CLAVE_REVISION_DIARIA = 'notificaciones.revisadas_el';

    public function __construct(protected AlertaService $alertaService) {}

    public function listar(User $usuario): array
    {
        $this->revisarUnaVezAlDia();

        return [
            'no_leidas' => $this->visibles($usuario)->whereNull('nu.leida_at')->count(),
            'notificaciones' => $this->visibles($usuario)
                ->select('notificaciones.id', 'tipo', 'titulo', 'mensaje', 'url', 'notificaciones.created_at', 'nu.leida_at')
                ->orderByRaw('nu.leida_at IS NOT NULL')
                ->latest('notificaciones.id')
                ->limit(self::LIMITE)
                ->get()
                ->each(fn (Notificacion $notificacion) => $notificacion->url = $this->urlParaUsuario($usuario, $notificacion->url)),
        ];
    }

    private function urlParaUsuario(User $usuario, string $url): string
    {
        return str_ends_with($url, self::SUFIJO_KARDEX) && !$usuario->can(self::PERMISO_KARDEX) ? self::URL_PRODUCTOS : $url;
    }

    public function marcarLeida(User $usuario, int $id): void
    {
        $this->registrar($usuario, $this->visibles($usuario)->where('notificaciones.id', $id)->firstOrFail(['notificaciones.id'])->id, ['leida_at' => now()]);
    }

    public function marcarTodasLeidas(User $usuario): void
    {
        $this->registrarVarias(
            $usuario,
            $this->visibles($usuario)->whereNull('nu.leida_at')->pluck('notificaciones.id'),
            'leida_at'
        );
    }

    public function eliminarTodas(User $usuario): void
    {
        $this->registrarVarias($usuario, $this->visibles($usuario)->pluck('notificaciones.id'), 'eliminada_at');
    }

    public function eliminar(User $usuario, int $id): void
    {
        $this->registrar($usuario, $this->visibles($usuario)->where('notificaciones.id', $id)->firstOrFail(['notificaciones.id'])->id, ['eliminada_at' => now()]);
    }

    public function sincronizar(): void
    {
        $this->reemplazar($this->alertaService->obtenerActivas(), Notificacion::query());
    }

    private function revisarUnaVezAlDia(): void
    {
        $hoy = now()->toDateString();

        if (Cache::get(self::CLAVE_REVISION_DIARIA) === $hoy) {
            return;
        }

        $this->sincronizar();
        Cache::forever(self::CLAVE_REVISION_DIARIA, $hoy);
    }

    public function sincronizarFechas(): void
    {
        $this->reemplazar(
            $this->alertaService->alertasDeFecha(),
            Notificacion::whereIn('tipo', AlertaService::TIPOS_DE_FECHA)
        );
    }

    public function actualizarStock(Producto $producto): void
    {
        $alerta = $this->alertaService->alertaStock($producto);

        $this->reemplazar(
            collect($alerta ? [$alerta] : []),
            Notificacion::whereIn('clave', $this->alertaService->clavesStock($producto))
        );
    }

    public function quitarStock(Producto $producto): void
    {
        Notificacion::whereIn('clave', $this->alertaService->clavesStock($producto))->delete();
    }

    private function reemplazar(Collection $alertas, Builder $vigentes): void
    {
        DB::transaction(function () use ($alertas, $vigentes) {
            $vigentes->whereNotIn('clave', $alertas->pluck('clave'))->delete();

            $ahora = now();
            $alertas
                ->map(fn (array $alerta) => [...$alerta, 'created_at' => $ahora, 'updated_at' => $ahora])
                ->chunk(self::FILAS_POR_BLOQUE)
                ->each(fn (Collection $bloque) => Notificacion::upsert($bloque->values()->all(), ['clave'], ['titulo', 'mensaje', 'url', 'updated_at']));
        });
    }

    private function visibles(User $usuario): Builder
    {
        return Notificacion::leftJoin(self::TABLA_USUARIO . ' as nu', fn ($join) => $join
                ->on('nu.notificacion_id', '=', 'notificaciones.id')
                ->where('nu.user_id', $usuario->id))
            ->whereNull('nu.eliminada_at')
            ->when(!$usuario->esAdministrador(), fn ($query) => $query->whereIn('permiso', $usuario->getAllPermissions()->pluck('name')));
    }

    private function registrar(User $usuario, int $notificacionId, array $valores): void
    {
        DB::table(self::TABLA_USUARIO)->updateOrInsert(
            ['notificacion_id' => $notificacionId, 'user_id' => $usuario->id],
            $valores
        );
    }

    private function registrarVarias(User $usuario, Collection $ids, string $columna): void
    {
        $ahora = now();

        DB::transaction(fn () => $ids
            ->map(fn (int $id) => ['notificacion_id' => $id, 'user_id' => $usuario->id, $columna => $ahora])
            ->chunk(self::FILAS_POR_BLOQUE)
            ->each(fn (Collection $bloque) => DB::table(self::TABLA_USUARIO)->upsert(
                $bloque->values()->all(),
                ['notificacion_id', 'user_id'],
                [$columna]
            )));
    }
}
