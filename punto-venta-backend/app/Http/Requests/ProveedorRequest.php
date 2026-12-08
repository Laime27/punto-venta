<?php

namespace App\Http\Requests;

use App\Rules\Telefono;
use App\Support\Texto;
use Illuminate\Foundation\Http\FormRequest;

class ProveedorRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge(Texto::compactarCampos($this->only(['nombre', 'correo', 'telefono', 'direccion'])));
    }

    public function rules(): array
    {
        $id = $this->route('proveedor');
        return [
            'nombre'    => ['required', 'string', 'max:255'],
            'correo'    => ['nullable', 'email:filter', 'max:255', 'unique:proveedores,correo,' . $id],
            'telefono'  => ['nullable', 'string', new Telefono],
            'direccion' => ['nullable', 'string', 'max:255'],
            'nota'      => ['nullable', 'string', 'max:255'],
        ];
    }
}
