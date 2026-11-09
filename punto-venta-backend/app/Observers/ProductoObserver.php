<?php

namespace App\Observers;

use App\Models\Producto;
use App\Services\Notificacion\NotificacionService;

class ProductoObserver
{
    private const CAMPOS_DE_LA_ALERTA = ['nombre', 'stock', 'stock_minimo'];

    public function __construct(protected NotificacionService $notificacionService) {}

    public function saved(Producto $producto): void
    {
        if ($producto->wasRecentlyCreated || $producto->wasChanged(self::CAMPOS_DE_LA_ALERTA)) {
            $this->notificacionService->actualizarStock($producto);
        }
    }

    public function deleted(Producto $producto): void
    {
        $this->notificacionService->quitarStock($producto);
    }
}
