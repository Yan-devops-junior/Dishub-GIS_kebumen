<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreComplaintRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'reporter_name'  => ['required', 'string', 'max:100'],
            'reporter_phone' => ['nullable', 'string', 'max:20'],
            'category'       => ['required', Rule::in(array_keys(config('lpju.kategori')))],
            'description'    => ['required', 'string', 'min:10', 'max:1000'],
            'address'        => ['required', 'string', 'max:255'],
            // Batas bounding box kasar Kabupaten Kebumen
            'latitude'       => ['required', 'numeric', 'between:-8.2,-7.3'],
            'longitude'      => ['required', 'numeric', 'between:109.1,110.1'],
            'photo'          => ['nullable', 'image', 'max:4096'], // maks 4 MB
        ];
    }
}
