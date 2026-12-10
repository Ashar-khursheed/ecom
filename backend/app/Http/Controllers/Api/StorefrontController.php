<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Look;
use App\Models\Post;
use App\Models\Product;
use Illuminate\Http\Request;

class StorefrontController extends Controller
{
    public function index()
    {
        $looks = Look::with(['products.category'])
            ->where('is_active', true)
            ->orderBy('display_order')
            ->get();

        $railProducts = Product::with('category')
            ->where('status', 'active')
            ->where('on_rail', true)
            ->orderBy('rail_order')
            ->get();

        $categories = Category::withCount(['products' => function ($q) {
            $q->where('status', 'active');
        }])
            ->where('is_active', true)
            ->orderBy('display_order')
            ->get();

        $featuredProducts = Product::with('category')
            ->where('status', 'active')
            ->orderByDesc('is_featured')
            ->orderBy('id')
            ->get();

        $posts = Post::where('is_published', true)
            ->orderByDesc('published_at')
            ->limit(4)
            ->get();

        return response()->json([
            'looks' => $looks,
            'rail_products' => $railProducts,
            'categories' => $categories,
            'products' => $featuredProducts,
            'posts' => $posts,
        ]);
    }

    public function products(Request $request)
    {
        $query = Product::with('category')->where('status', 'active');

        if ($request->filled('category') && $request->category !== 'all') {
            $categorySlug = $request->category;
            $query->whereHas('category', fn ($q) => $q->where('slug', $categorySlug));
        }

        if ($request->filled('search')) {
            $term = $request->search;
            $query->where(function ($q) use ($term) {
                $q->where('name', 'like', "%{$term}%")
                    ->orWhere('subtitle', 'like', "%{$term}%")
                    ->orWhere('description', 'like', "%{$term}%")
                    ->orWhere('fabric_details', 'like', "%{$term}%");
            });
        }

        if ($request->boolean('on_rail')) {
            $query->where('on_rail', true)->orderBy('rail_order');
        } else {
            match ($request->get('sort')) {
                'price_asc' => $query->orderBy('price', 'asc'),
                'price_desc' => $query->orderBy('price', 'desc'),
                'newest' => $query->orderByDesc('created_at'),
                default => $query->orderByDesc('is_featured')->orderBy('id'),
            };
        }

        return response()->json([
            'products' => $query->get(),
        ]);
    }

    public function productDetail(string $slug)
    {
        $product = Product::with(['category', 'looks.products'])
            ->where('slug', $slug)
            ->where('status', 'active')
            ->firstOrFail();

        $related = Product::with('category')
            ->where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->where('status', 'active')
            ->limit(4)
            ->get();

        return response()->json([
            'product' => $product,
            'related' => $related,
        ]);
    }

    public function categories()
    {
        $categories = Category::withCount(['products' => fn ($q) => $q->where('status', 'active')])
            ->where('is_active', true)
            ->orderBy('display_order')
            ->get();

        return response()->json(['categories' => $categories]);
    }

    public function looks()
    {
        $looks = Look::with(['products.category'])
            ->where('is_active', true)
            ->orderBy('display_order')
            ->get();

        return response()->json(['looks' => $looks]);
    }
}
