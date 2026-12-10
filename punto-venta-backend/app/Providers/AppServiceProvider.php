<?php

namespace App\Providers;

use App\Models\Caja;
use App\Models\Comprobante;
use App\Models\ComprobanteCredito;
use App\Models\Cotizacion;
use App\Models\Producto;
use App\Models\User;
use App\Observers\AlertaFechaObserver;
use App\Observers\ComprobanteObserver;
use App\Observers\ProductoObserver;
use App\Services\EmpresaService;
use App\Support\BusquedaTexto;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Todo el sistema trabaja con la zona horaria configurada en la empresa
        $zonaHoraria = EmpresaService::zonaHorariaActual();
        config(['app.timezone' => $zonaHoraria]);
        date_default_timezone_set($zonaHoraria);

        Gate::before(fn (User $user) => $user->esAdministrador() ? true : null);

        JsonResource::withoutWrapping();

        $this->registrarBusquedaSinTildes();
        $this->registrarAlertasAlMomento();
    }

    private function registrarAlertasAlMomento(): void
    {
        Producto::observe(ProductoObserver::class);
        Comprobante::observe(ComprobanteObserver::class);
        Caja::observe(AlertaFechaObserver::class);
        Cotizacion::observe(AlertaFechaObserver::class);
        ComprobanteCredito::observe(AlertaFechaObserver::class);
    }

    private function registrarBusquedaSinTildes(): void
    {
        Builder::macro('whereContiene', function (string $columna, string $texto) {
            return BusquedaTexto::filtrar($this, $columna, $texto);
        });

        Builder::macro('orWhereContiene', function (string $columna, string $texto) {
            return BusquedaTexto::filtrar($this, $columna, $texto, 'or');
        });
    }
}
