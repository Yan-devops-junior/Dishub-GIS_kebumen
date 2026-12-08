<?php

use App\Http\Controllers\Admin\ComplaintController as AdminComplaintController;
use App\Http\Controllers\MapController;
use App\Http\Controllers\PublicComplaintController;
use Illuminate\Support\Facades\Route;

// Publik
Route::get('/', [PublicComplaintController::class, 'index'])->name('home');
Route::post('/pengaduan', [PublicComplaintController::class, 'store'])
    ->middleware('throttle:10,1')   // maks 10 laporan per menit per IP
    ->name('pengaduan.store');
Route::get('/lacak/{ticket?}', [PublicComplaintController::class, 'track'])->name('pengaduan.lacak');

// API peta (JSON)
Route::prefix('api/peta')->name('api.peta.')->group(function () {
    Route::get('pengaduan', [MapController::class, 'complaints'])->name('pengaduan');
    Route::get('cek-duplikat', [MapController::class, 'duplicates'])->name('duplikat');
});

// Admin / petugas
Route::middleware(['auth', 'role:admin,petugas'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/', [AdminComplaintController::class, 'index'])->name('dashboard');
        Route::get('pengaduan/{complaint}', [AdminComplaintController::class, 'show'])->name('pengaduan.show');
        Route::patch('pengaduan/{complaint}/status', [AdminComplaintController::class, 'updateStatus'])->name('pengaduan.status');
});

require __DIR__.'/settings.php';
