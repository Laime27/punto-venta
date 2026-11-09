<?php

namespace App\Observers;

use App\Services\Notificacion\NotificacionService;

class AlertaFechaObserver
{
    public function __construct(protected NotificacionService $notificacionService) {}

    public function saved(): void
    {
        $this->notificacionService->sincronizarFechas();
    }

    public function deleted(): void
    {
        $this->notificacionService->sincronizarFechas();
    }
}
