<?php

use App\Http\Controllers\Admin\ComplaintController as AdminComplaintController;
use App\Http\Controllers\Admin\StaffController;
use App\Http\Controllers\MapController;
use App\Http\Controllers\PublicComplaintController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Publik
Route::get('/', [PublicComplaintController::class, 'index'])->name('home');
Route::post('/pengaduan', [PublicComplaintController::class, 'store'])
    ->middleware('throttle:10,1')   // maks 10 laporan per menit per IP
    ->name('pengaduan.store');
Route::get('/lacak/{ticket?}', [PublicComplaintController::class, 'track'])->name('pengaduan.lacak');

Route::get('/dashboard', function (Request $request) {
    return $request->user()->isPetugas()
        ? redirect()->route('admin.dashboard')
        : redirect()->route('home');
})->middleware('auth')->name('dashboard');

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

Route::middleware(['auth', 'role:admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::patch('pengaduan/{complaint}/assign', [AdminComplaintController::class, 'assign'])->name('pengaduan.assign');
        Route::get('petugas', [StaffController::class, 'index'])->name('petugas.index');
        Route::post('petugas', [StaffController::class, 'store'])->name('petugas.store');
        Route::put('petugas/{petugas}', [StaffController::class, 'update'])->name('petugas.update');
        Route::delete('petugas/{petugas}', [StaffController::class, 'destroy'])->name('petugas.destroy');
    });

require __DIR__.'/settings.php';
