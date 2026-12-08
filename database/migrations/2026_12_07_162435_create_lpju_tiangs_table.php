<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('lpju_tiangs', function (Blueprint $table) {
            $table->id();
            $table->string('kode', 30)->unique();
            $table->foreignId('kecamatan_id')->constrained()->cascadeOnDelete();
            $table->string('alamat');
            $table->decimal('latitude', 10, 7);
            $table->decimal('longitude', 10, 7);
            $table->string('jenis_lampu', 50)->default('LED');
            $table->unsignedSmallInteger('daya_watt')->default(60);
            $table->year('tahun_pasang')->nullable();
            $table->string('kondisi', 20)->default('normal');
            $table->timestamps();
            $table->index(['latitude', 'longitude']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('lpju_tiangs');
    }
};
