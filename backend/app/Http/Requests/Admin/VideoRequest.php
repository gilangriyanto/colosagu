<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class VideoRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:5000'],
            'youtube_url' => ['required', 'url:https,http', 'max:500', 'regex:#^https?://(www\.|m\.)?(youtube\.com|youtu\.be)/#i'],
            'thumbnail_url' => ['nullable', 'url:https,http', 'max:500'],
            'is_featured' => ['required', 'boolean'],
        ];
    }
}
