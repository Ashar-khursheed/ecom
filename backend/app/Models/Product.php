<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $fillable = [
        'category_id',
        'name',
        'slug',
        'sku',
        'subtitle',
        'description',
        'fabric_details',
        'color_name',
        'color_hex',
        'price',
        'compare_price',
        'stock',
        'sizes',
        'image_url',
        'hanger_image_url',
        'gallery',
        'is_featured',
        'on_rail',
        'rail_order',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'float',
            'compare_price' => 'float',
            'sizes' => 'array',
            'gallery' => 'array',
            'is_featured' => 'boolean',
            'on_rail' => 'boolean',
        ];
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function looks()
    {
        return $this->belongsToMany(Look::class, 'look_product')
            ->withPivot('sort_order')
            ->withTimestamps();
    }
}
