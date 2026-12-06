<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Tabel konten website: program, artikel blog, galeri foto, dan video.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('programs', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description');
            $table->string('icon', 50);   // nama ikon yang dikenali frontend, mis. "Sprout"
            $table->string('status', 50)->default('Aktif');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('blog_posts', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('excerpt');
            $table->longText('content');  // HTML yang SUDAH disanitasi di server
            $table->string('author', 100)->default('Colo Sagu Team');
            $table->boolean('is_published')->default(false)->index();
            $table->timestamps();
        });

        Schema::create('gallery_items', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('image_path'); // relatif terhadap disk "public", mis. gallery/abc.jpg
            $table->timestamps();
        });

        Schema::create('videos', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('youtube_url', 500);
            $table->string('thumbnail_url', 500)->nullable();
            $table->boolean('is_featured')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('videos');
        Schema::dropIfExists('gallery_items');
        Schema::dropIfExists('blog_posts');
        Schema::dropIfExists('programs');
    }
};
