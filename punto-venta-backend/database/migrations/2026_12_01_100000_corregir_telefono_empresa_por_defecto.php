<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('empresas')
            ->where('telefono', '987654321')
            ->update(['telefono' => '995305303']);
    }

    public function down(): void
    {
        DB::table('empresas')
            ->where('telefono', '995305303')
            ->update(['telefono' => '987654321']);
    }
};
