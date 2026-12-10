<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Look;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function stats()
    {
        $totalRevenue = Order::where('status', '!=', 'cancelled')->sum('total');
        $totalOrders = Order::count();
        $pendingOrders = Order::where('status', 'pending')->count();
        $totalProducts = Product::count();
        $railProducts = Product::where('on_rail', true)->count();
        $totalLooks = Look::count();
        $totalCategories = Category::count();
        $totalCustomers = User::where('role', 'customer')->count();
        $lowStockProducts = Product::with('category')
            ->where('stock', '<=', 8)
            ->orderBy('stock')
            ->limit(6)
            ->get();

        $recentOrders = Order::with('items')
            ->orderByDesc('created_at')
            ->limit(8)
            ->get();

        $ordersByStatus = Order::select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->pluck('count', 'status');

        $categoryRevenue = Category::withCount('products')->get()->map(function ($cat) {
            return [
                'id' => $cat->id,
                'name' => $cat->name,
                'products_count' => $cat->products_count,
            ];
        });

        return response()->json([
            'kpis' => [
                'total_revenue' => round((float) $totalRevenue, 2),
                'total_orders' => $totalOrders,
                'pending_orders' => $pendingOrders,
                'total_products' => $totalProducts,
                'rail_products' => $railProducts,
                'total_looks' => $totalLooks,
                'total_categories' => $totalCategories,
                'total_customers' => $totalCustomers,
            ],
            'orders_by_status' => $ordersByStatus,
            'recent_orders' => $recentOrders,
            'low_stock_products' => $lowStockProducts,
            'category_breakdown' => $categoryRevenue,
        ]);
    }
}
