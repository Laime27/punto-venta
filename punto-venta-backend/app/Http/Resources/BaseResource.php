<?php

namespace App\Http\Resources;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\Resources\Json\JsonResource;

abstract class BaseResource extends JsonResource
{
    public static function paginado(LengthAwarePaginator $paginador): LengthAwarePaginator
    {
        return $paginador->through(fn ($modelo) => new static($modelo));
    }
}
