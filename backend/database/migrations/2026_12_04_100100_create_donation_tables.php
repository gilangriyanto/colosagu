<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Event (kampanye) donasi dan transaksi donasi lewat Midtrans.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('donation_events', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->date('start_date');
            $table->date('end_date');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('donations', function (Blueprint $table) {
            $table->id();
            $table->string('order_id', 50)->unique();
            // Event tidak bisa dihapus selama masih punya donasi.
            $table->foreignId('donation_event_id')->constrained()->restrictOnDelete();
            $table->string('name', 100);
            $table->unsignedBigInteger('amount');
            // pending → settlement/capture (berhasil) atau deny/cancel/expire/failure/refund.
            // Hanya diubah oleh webhook Midtrans yang lolos verifikasi signature.
            $table->string('status', 30)->default('pending')->index();
            $table->string('snap_token')->nullable();
            $table->string('payment_type', 50)->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('donations');
        Schema::dropIfExists('donation_events');
    }
};
