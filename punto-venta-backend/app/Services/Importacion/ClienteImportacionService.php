<?php

namespace App\Services\Importacion;

use App\Models\Cliente;
use Illuminate\Database\Eloquent\Model;

class ClienteImportacionService extends ContactoImportacionService
{
    protected function modelo(): string
    {
        return Cliente::class;
    }

    protected function singular(): string
    {
        return 'cliente';
    }

    protected function plural(): string
    {
        return 'clientes';
    }

    protected function esReservado(Model $registro): bool
    {
        return (bool) $registro->es_sistema;
    }

    public function ejemplos(): array
    {
        return [
            ['María Quispe Huamán', 'maria.quispe@gmail.com', '987 654 321', 'Jr. Los Pinos 245, SJL', 'Compra al crédito los fines de mes'],
            ['Restaurante El Sabor', 'compras@elsabor.pe', '01 456 7890', 'Av. Próceres 1020, SJL', null],
        ];
    }
}
