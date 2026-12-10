<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Post;
use App\Models\Product;
use Illuminate\Http\Request;

class BlogController extends Controller
{
    public function index(Request $request)
    {
        $query = Post::where('is_published', true)->orderByDesc('published_at');

        if ($request->filled('category') && $request->category !== 'all') {
            $query->where('category', $request->category);
        }

        return response()->json([
            'posts' => $query->get(),
        ]);
    }

    public function show(string $slug)
    {
        $post = Post::where('slug', $slug)
            ->where('is_published', true)
            ->firstOrFail();

        $relatedPosts = Post::where('is_published', true)
            ->where('id', '!=', $post->id)
            ->orderByDesc('published_at')
            ->limit(3)
            ->get();

        $featuredProducts = Product::with('category')
            ->where('status', 'active')
            ->limit(3)
            ->get();

        return response()->json([
            'post' => $post,
            'related_posts' => $relatedPosts,
            'featured_products' => $featuredProducts,
        ]);
    }
}
