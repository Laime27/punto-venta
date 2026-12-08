<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ImportarArchivoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'archivo_excel' => ['required', 'file', 'mimes:xlsx,xls,csv'],
        ];
    }

    public function messages(): array
    {
        return [
            'archivo_excel.required' => 'Debe seleccionar un archivo.',
            'archivo_excel.mimes' => 'Formato de archivo no válido. Solo se admiten Excel o CSV.',
        ];
    }
}
