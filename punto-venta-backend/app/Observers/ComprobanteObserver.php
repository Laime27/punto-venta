<?php

namespace App\Observers;

use App\Models\Comprobante;
use App\Services\Notificacion\NotificacionService;

class ComprobanteObserver
{
    public function __construct(protected NotificacionService $notificacionService) {}

    public function updated(Comprobante $comprobante): void
    {
        if ($comprobante->wasChanged('estado')) {
            $this->notificacionService->sincronizarFechas();
        }
    }
}
