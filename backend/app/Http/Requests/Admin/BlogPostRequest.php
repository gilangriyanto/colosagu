<?php

namespace App\Http\Requests\Admin;

use App\Services\HtmlSanitizer;
use Illuminate\Foundation\Http\FormRequest;

class BlogPostRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'excerpt' => ['required', 'string', 'max:1000'],
            'content' => ['required', 'string', 'max:'.HtmlSanitizer::MAX_LENGTH],
            'author' => ['nullable', 'string', 'max:100'],
            'is_published' => ['required', 'boolean'],
        ];
    }
}
