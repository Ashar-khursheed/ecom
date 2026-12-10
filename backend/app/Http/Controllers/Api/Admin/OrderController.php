<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\User;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $query = Order::with('items')->orderByDesc('created_at');

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $term = $request->search;
            $query->where(function ($q) use ($term) {
                $q->where('order_number', 'like', "%{$term}%")
                    ->orWhere('customer_name', 'like', "%{$term}%")
                    ->orWhere('customer_email', 'like', "%{$term}%");
            });
        }

        return response()->json([
            'orders' => $query->get(),
        ]);
    }

    public function show(Order $order)
    {
        return response()->json([
            'order' => $order->load('items'),
        ]);
    }

    public function updateStatus(Request $request, Order $order)
    {
        $validated = $request->validate([
            'status' => ['required', 'in:pending,processing,shipped,delivered,cancelled'],
            'payment_status' => ['sometimes', 'in:pending,paid,refunded'],
        ]);

        $order->update($validated);

        return response()->json([
            'message' => 'Order status updated.',
            'order' => $order->fresh()->load('items'),
        ]);
    }

    public function customers()
    {
        $customers = User::withCount('orders')
            ->withSum('orders', 'total')
            ->where('role', 'customer')
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'customers' => $customers,
        ]);
    }
}
