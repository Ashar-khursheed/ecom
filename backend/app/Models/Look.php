<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Look extends Model
{
    protected $fillable = [
        'title',
        'slug',
        'season',
        'subtitle',
        'model_image_url',
        'display_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function products()
    {
        return $this->belongsToMany(Product::class, 'look_product')
            ->withPivot('sort_order')
            ->orderBy('look_product.sort_order')
            ->withTimestamps();
    }
}
