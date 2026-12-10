<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with('category')->orderByDesc('id');

        if ($request->filled('search')) {
            $term = $request->search;
            $query->where(function ($q) use ($term) {
                $q->where('name', 'like', "%{$term}%")
                    ->orWhere('sku', 'like', "%{$term}%");
            });
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        return response()->json([
            'products' => $query->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:255'],
            'sku' => ['nullable', 'string', 'max:100', 'unique:products,sku'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'fabric_details' => ['nullable', 'string', 'max:255'],
            'color_name' => ['nullable', 'string', 'max:100'],
            'color_hex' => ['nullable', 'string', 'max:20'],
            'price' => ['required', 'numeric', 'min:0'],
            'compare_price' => ['nullable', 'numeric', 'min:0'],
            'stock' => ['required', 'integer', 'min:0'],
            'sizes' => ['nullable', 'array'],
            'image_url' => ['required', 'string', 'max:1000'],
            'hanger_image_url' => ['nullable', 'string', 'max:1000'],
            'is_featured' => ['boolean'],
            'on_rail' => ['boolean'],
            'rail_order' => ['integer'],
            'status' => ['in:active,draft,archived'],
        ]);

        $baseSlug = Str::slug($validated['name']);
        $slug = $baseSlug;
        $counter = 1;
        while (Product::where('slug', $slug)->exists()) {
            $slug = $baseSlug . '-' . $counter++;
        }

        $product = Product::create([
            ...$validated,
            'slug' => $slug,
            'sku' => $validated['sku'] ?? 'MNT-' . strtoupper(Str::random(6)),
            'sizes' => $validated['sizes'] ?? ['XS', 'S', 'M', 'L', 'XL'],
            'hanger_image_url' => $validated['hanger_image_url'] ?: $validated['image_url'],
            'color_hex' => $validated['color_hex'] ?: '#1a1a1a',
            'status' => $validated['status'] ?? 'active',
        ]);

        return response()->json([
            'message' => 'Product created.',
            'product' => $product->load('category'),
        ], 201);
    }

    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'category_id' => ['sometimes', 'exists:categories,id'],
            'name' => ['sometimes', 'string', 'max:255'],
            'sku' => ['sometimes', 'string', 'max:100', 'unique:products,sku,' . $product->id],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'fabric_details' => ['nullable', 'string', 'max:255'],
            'color_name' => ['nullable', 'string', 'max:100'],
            'color_hex' => ['nullable', 'string', 'max:20'],
            'price' => ['sometimes', 'numeric', 'min:0'],
            'compare_price' => ['nullable', 'numeric', 'min:0'],
            'stock' => ['sometimes', 'integer', 'min:0'],
            'sizes' => ['nullable', 'array'],
            'image_url' => ['sometimes', 'string', 'max:1000'],
            'hanger_image_url' => ['nullable', 'string', 'max:1000'],
            'is_featured' => ['boolean'],
            'on_rail' => ['boolean'],
            'rail_order' => ['integer'],
            'status' => ['in:active,draft,archived'],
        ]);

        $product->update($validated);

        return response()->json([
            'message' => 'Product updated.',
            'product' => $product->fresh()->load('category'),
        ]);
    }

    public function destroy(Product $product)
    {
        $product->delete();

        return response()->json([
            'message' => 'Product deleted.',
        ]);
    }

    public function uploadImage(Request $request)
    {
        $request->validate([
            'image' => ['required', 'image', 'max:5120'],
        ]);

        $path = $request->file('image')->store('uploads', 'public');
        $url = url('storage/' . $path);

        return response()->json([
            'url' => $url,
            'path' => $path,
        ], 201);
    }
}
