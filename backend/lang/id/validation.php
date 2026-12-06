<?php

// Pesan validasi Bahasa Indonesia untuk aturan yang dipakai di API ini.
// Aturan lain otomatis memakai pesan bahasa Inggris bawaan Laravel.
return [
    'after_or_equal' => ':attribute harus tanggal yang sama atau setelah :date.',
    'boolean' => ':attribute harus bernilai benar atau salah.',
    'confirmed' => 'Konfirmasi :attribute tidak cocok.',
    'current_password' => 'Password saat ini salah.',
    'date_format' => ':attribute harus berformat :format.',
    'different' => ':attribute harus berbeda dengan :other.',
    'email' => ':attribute harus alamat email yang valid.',
    'file' => ':attribute harus berupa file.',
    'image' => ':attribute harus berupa gambar.',
    'in' => ':attribute yang dipilih tidak valid.',
    'integer' => ':attribute harus berupa angka bulat.',
    'max' => [
        'numeric' => ':attribute maksimal :max.',
        'file' => 'Ukuran :attribute maksimal :max kilobyte.',
        'string' => ':attribute maksimal :max karakter.',
    ],
    'mimes' => ':attribute harus berupa file: :values.',
    'min' => [
        'numeric' => ':attribute minimal :min.',
        'string' => ':attribute minimal :min karakter.',
    ],
    'regex' => 'Format :attribute tidak valid.',
    'required' => ':attribute wajib diisi.',
    'string' => ':attribute harus berupa teks.',
    'uploaded' => ':attribute gagal diunggah.',
    'url' => ':attribute harus URL yang valid.',

    'attributes' => [
        'amount' => 'nominal',
        'author' => 'penulis',
        'content' => 'isi artikel',
        'current_password' => 'password saat ini',
        'description' => 'deskripsi',
        'end_date' => 'tanggal selesai',
        'excerpt' => 'ringkasan',
        'icon' => 'ikon',
        'image' => 'gambar',
        'is_active' => 'status aktif',
        'is_featured' => 'unggulan',
        'is_published' => 'status publikasi',
        'name' => 'nama',
        'password' => 'password',
        'start_date' => 'tanggal mulai',
        'thumbnail_url' => 'URL thumbnail',
        'title' => 'judul',
        'youtube_url' => 'URL YouTube',
    ],
];
