<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class BlogImageRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'image' => ['required', 'file', ...ImageUploadRules::rules()],
        ];
    }
}
