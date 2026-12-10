<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PostController extends Controller
{
    public function index()
    {
        return response()->json([
            'posts' => Post::orderByDesc('created_at')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'category' => ['nullable', 'string', 'max:80'],
            'excerpt' => ['required', 'string', 'max:600'],
            'content' => ['required', 'string'],
            'cover_image' => ['nullable', 'string', 'max:1000'],
            'author_name' => ['nullable', 'string', 'max:120'],
            'reading_time' => ['integer', 'min:1', 'max:60'],
            'meta_title' => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string', 'max:320'],
            'aeo_summary' => ['nullable', 'string'],
            'faq_items' => ['nullable', 'array'],
            'is_published' => ['boolean'],
        ]);

        $baseSlug = Str::slug($validated['title']);
        $slug = $baseSlug;
        $i = 1;
        while (Post::where('slug', $slug)->exists()) {
            $slug = $baseSlug . '-' . $i++;
        }

        $post = Post::create([
            ...$validated,
            'slug' => $slug,
            'category' => $validated['category'] ?: 'Editorial',
            'author_name' => $validated['author_name'] ?: 'SenSz Editorial Desk',
            'reading_time' => $validated['reading_time'] ?? 4,
            'is_published' => $validated['is_published'] ?? true,
            'published_at' => now(),
        ]);

        return response()->json(['post' => $post], 201);
    }

    public function update(Request $request, Post $post)
    {
        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'category' => ['nullable', 'string', 'max:80'],
            'excerpt' => ['sometimes', 'string', 'max:600'],
            'content' => ['sometimes', 'string'],
            'cover_image' => ['nullable', 'string', 'max:1000'],
            'author_name' => ['nullable', 'string', 'max:120'],
            'reading_time' => ['integer', 'min:1', 'max:60'],
            'meta_title' => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string', 'max:320'],
            'aeo_summary' => ['nullable', 'string'],
            'faq_items' => ['nullable', 'array'],
            'is_published' => ['boolean'],
        ]);

        $post->update($validated);

        return response()->json(['post' => $post->fresh()]);
    }

    public function destroy(Post $post)
    {
        $post->delete();
        return response()->json(['message' => 'Post deleted.']);
    }
}
