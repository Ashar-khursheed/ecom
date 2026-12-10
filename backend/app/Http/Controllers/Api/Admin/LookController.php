<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Look;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class LookController extends Controller
{
    public function index()
    {
        $looks = Look::with(['products.category'])
            ->orderBy('display_order')
            ->orderBy('id')
            ->get();

        return response()->json(['looks' => $looks]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'season' => ['nullable', 'string', 'max:100'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'model_image_url' => ['required', 'string', 'max:1000'],
            'display_order' => ['integer'],
            'is_active' => ['boolean'],
            'product_ids' => ['array'],
            'product_ids.*' => ['exists:products,id'],
        ]);

        $baseSlug = Str::slug($validated['title']);
        $slug = $baseSlug;
        $i = 1;
        while (Look::where('slug', $slug)->exists()) {
            $slug = $baseSlug . '-' . $i++;
        }

        $look = Look::create([
            'title' => $validated['title'],
            'slug' => $slug,
            'season' => $validated['season'] ?? 'AUTUMN / WINTER',
            'subtitle' => $validated['subtitle'] ?? null,
            'model_image_url' => $validated['model_image_url'],
            'display_order' => $validated['display_order'] ?? 0,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        if (!empty($validated['product_ids'])) {
            $syncData = [];
            foreach ($validated['product_ids'] as $index => $pid) {
                $syncData[$pid] = ['sort_order' => $index];
            }
            $look->products()->sync($syncData);
        }

        return response()->json([
            'message' => 'Look created.',
            'look' => $look->load('products.category'),
        ], 201);
    }

    public function update(Request $request, Look $look)
    {
        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'season' => ['nullable', 'string', 'max:100'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'model_image_url' => ['sometimes', 'string', 'max:1000'],
            'display_order' => ['integer'],
            'is_active' => ['boolean'],
            'product_ids' => ['sometimes', 'array'],
            'product_ids.*' => ['exists:products,id'],
        ]);

        $look->update(collect($validated)->except('product_ids')->toArray());

        if (array_key_exists('product_ids', $validated)) {
            $syncData = [];
            foreach ($validated['product_ids'] as $index => $pid) {
                $syncData[$pid] = ['sort_order' => $index];
            }
            $look->products()->sync($syncData);
        }

        return response()->json([
            'message' => 'Look updated.',
            'look' => $look->fresh()->load('products.category'),
        ]);
    }

    public function destroy(Look $look)
    {
        $look->delete();

        return response()->json([
            'message' => 'Look deleted.',
        ]);
    }
}
