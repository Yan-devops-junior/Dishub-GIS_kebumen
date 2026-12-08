<?php

namespace App\Models;

use App\Enums\ComplaintStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ComplaintLog extends Model
{
    protected $fillable = ['complaint_id', 'user_id', 'status_dari', 'status_ke', 'catatan'];

    protected function casts(): array
    {
        return [
            'status_dari' => ComplaintStatus::class,
            'status_ke'   => ComplaintStatus::class,
        ];
    }

    public function complaint(): BelongsTo { return $this->belongsTo(Complaint::class); }
    public function user(): BelongsTo      { return $this->belongsTo(User::class); }
}