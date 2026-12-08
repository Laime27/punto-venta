<?php

use App\Enums\TipoComprobantePagoEnum;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('comprobante_pagos', function (Blueprint $table) {
            $table->enum('tipo', array_column(TipoComprobantePagoEnum::cases(), 'value'))
                ->default(TipoComprobantePagoEnum::VENTA->value)
                ->after('metodo_pago_id');
        });

        DB::table('comprobante_pagos')
            ->where('referencia', 'like', 'Abono del credito%')
            ->update(['tipo' => TipoComprobantePagoEnum::ABONO->value]);
    }

    public function down(): void
    {
        Schema::table('comprobante_pagos', function (Blueprint $table) {
            $table->dropColumn('tipo');
        });
    }
};
