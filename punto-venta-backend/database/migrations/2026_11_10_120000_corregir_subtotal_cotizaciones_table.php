<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('cotizaciones')
            ->where('descuento', '>', 0)
            ->update(['subtotal' => DB::raw('subtotal + descuento')]);
    }

    public function down(): void
    {
        DB::table('cotizaciones')
            ->where('descuento', '>', 0)
            ->update(['subtotal' => DB::raw('subtotal - descuento')]);
    }
};
