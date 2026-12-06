<?php

namespace App\Http\Requests\Admin;

use App\Models\Program;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProgramRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:5000'],
            'icon' => ['required', Rule::in(Program::ICONS)],
            'status' => ['required', Rule::in(Program::STATUSES)],
            'is_active' => ['required', 'boolean'],
        ];
    }
}
