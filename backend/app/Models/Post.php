<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Post extends Model
{
    protected $fillable = [
        'title',
        'slug',
        'category',
        'excerpt',
        'content',
        'cover_image',
        'author_name',
        'reading_time',
        'meta_title',
        'meta_description',
        'aeo_summary',
        'faq_items',
        'is_published',
        'published_at',
    ];

    protected function casts(): array
    {
        return [
            'faq_items' => 'array',
            'is_published' => 'boolean',
            'published_at' => 'datetime',
        ];
    }
}
