<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Look;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $assetBase = 'https://reel-ref-try-the-look.vercel.app/assets';

        // 1. Users (Admin + Demo Customers)
        User::updateOrCreate(
            ['email' => 'admin@sensz.store'],
            [
                'name' => 'SenSz Studio Admin',
                'password' => Hash::make('admin123'),
                'role' => 'admin',
                'phone' => '+1 212 555 0192',
                'address' => '142 Mercer Street, SoHo, New York',
            ]
        );

        // Keep legacy admin email working as well
        User::updateOrCreate(
            ['email' => 'admin@manto.store'],
            [
                'name' => 'SenSz Studio Admin',
                'password' => Hash::make('admin123'),
                'role' => 'admin',
                'phone' => '+1 212 555 0192',
                'address' => '142 Mercer Street, SoHo, New York',
            ]
        );

        $customer1 = User::updateOrCreate(
            ['email' => 'customer@sensz.store'],
            [
                'name' => 'Elena Vance',
                'password' => Hash::make('customer123'),
                'role' => 'customer',
                'phone' => '+1 917 555 0148',
                'address' => '88 Crosby Street, New York',
            ]
        );

        $customer2 = User::updateOrCreate(
            ['email' => 'marcus@sensz.co'],
            [
                'name' => 'Marcus Lindqvist',
                'password' => Hash::make('customer123'),
                'role' => 'customer',
                'phone' => '+46 70 123 4567',
                'address' => 'Biblioteksgatan 11, Stockholm',
            ]
        );

        // 2. Categories
        $categoriesData = [
            ['name' => 'Footwear', 'slug' => 'footwear', 'description' => 'Architectural low-tops and court silhouettes.', 'display_order' => 1],
            ['name' => 'Hoodies', 'slug' => 'hoodies', 'description' => 'Heavyweight fleece and graphic studio hoodies.', 'display_order' => 2],
            ['name' => 'Sweatshirts', 'slug' => 'sweatshirts', 'description' => 'Boxy drop-shoulder crewnecks and knit layers.', 'display_order' => 3],
            ['name' => 'Tees', 'slug' => 'tees', 'description' => 'Heavy jersey graphic and essential studio tees.', 'display_order' => 4],
        ];

        $categories = [];
        foreach ($categoriesData as $cat) {
            $categories[$cat['slug']] = Category::updateOrCreate(['slug' => $cat['slug']], $cat);
        }

        // 3. Exact 8 Runway Cut-out Products (Transparent WebP Studio Assets)
        $productsData = [
            [
                'category' => 'footwear',
                'name' => 'Air Jordan 12 Retro',
                'slug' => 'tatum-5-orbit-copy',
                'sku' => 'SNSZ-FTW-001',
                'subtitle' => 'SenSz Footwear',
                'description' => 'Low-profile court sneaker in chalk-grey suede with espresso swoosh paneling and subtle rose heel accents.',
                'fabric_details' => 'Premium Suede · Sculpted Rubber Outsole',
                'color_name' => 'Chalk / Espresso',
                'color_hex' => '#D8D4CC',
                'price' => 149,
                'compare_price' => 175,
                'stock' => 22,
                'sizes' => ['40', '41', '42', '43', '44', '45', '46'],
                'image_url' => "{$assetBase}/source-tatum-5-orbit-copy.webp",
                'hanger_image_url' => "{$assetBase}/source-tatum-5-orbit-copy.webp",
                'is_featured' => true,
                'on_rail' => true,
                'rail_order' => 1,
            ],
            [
                'category' => 'tees',
                'name' => 'Reign Graphic Tee',
                'slug' => 'tshirt',
                'sku' => 'SNSZ-TEE-002',
                'subtitle' => 'SenSz Studio',
                'description' => 'Heavyweight 280gsm combed cotton jersey tee with contrast blush rib collar and screen-printed gothic crest.',
                'fabric_details' => '100% Heavyweight Combed Cotton · 280 GSM',
                'color_name' => 'Washed Black',
                'color_hex' => '#151413',
                'price' => 199,
                'compare_price' => null,
                'stock' => 30,
                'sizes' => ['S', 'L', 'M', 'XL'],
                'image_url' => "{$assetBase}/source-tshirt.webp",
                'hanger_image_url' => "{$assetBase}/source-tshirt.webp",
                'is_featured' => true,
                'on_rail' => true,
                'rail_order' => 2,
            ],
            [
                'category' => 'sweatshirts',
                'name' => 'Atelier Crew Sweatshirt',
                'slug' => 'sweatshirt',
                'sku' => 'SNSZ-SWT-003',
                'subtitle' => 'SenSz Studio',
                'description' => 'Relaxed drop-shoulder crewneck crafted from loopback French terry in warm stone beige with tonal chest emblem.',
                'fabric_details' => '100% Loopback French Terry · 460 GSM',
                'color_name' => 'Warm Stone',
                'color_hex' => '#C9BFA9',
                'price' => 199,
                'compare_price' => null,
                'stock' => 26,
                'sizes' => ['S', 'L', 'M', 'XL'],
                'image_url' => "{$assetBase}/source-sweatshirt.webp",
                'hanger_image_url' => "{$assetBase}/source-sweatshirt.webp",
                'is_featured' => true,
                'on_rail' => true,
                'rail_order' => 3,
            ],
            [
                'category' => 'footwear',
                'name' => 'Tatum 5 Orbit',
                'slug' => 'tatum-5-orbit',
                'sku' => 'SNSZ-FTW-004',
                'subtitle' => 'SenSz Footwear',
                'description' => 'Heritage court silhouette pairing crisp white tumbled leather with obsidian collar trim, elephant overlays, and crimson eyelets.',
                'fabric_details' => 'Tumbled Full-Grain Leather · Air Cushioning',
                'color_name' => 'White / Cement',
                'color_hex' => '#F4F4F2',
                'price' => 149,
                'compare_price' => null,
                'stock' => 19,
                'sizes' => ['40', '41', '42', '43', '44', '45', '46'],
                'image_url' => "{$assetBase}/source-tatum-5-orbit.webp",
                'hanger_image_url' => "{$assetBase}/source-tatum-5-orbit.webp",
                'is_featured' => true,
                'on_rail' => true,
                'rail_order' => 4,
            ],
            [
                'category' => 'hoodies',
                'name' => 'Starlight Hoodie Black',
                'slug' => 'hoodie-black',
                'sku' => 'SNSZ-HDY-005',
                'subtitle' => 'SenSz Studio',
                'description' => 'Boxy heavyweight brushed fleece hoodie in deep jet black featuring an oversized pewter star burst print.',
                'fabric_details' => '100% Organic Cotton Fleece · 500 GSM',
                'color_name' => 'Jet Black',
                'color_hex' => '#111111',
                'price' => 199,
                'compare_price' => null,
                'stock' => 15,
                'sizes' => ['S', 'L', 'M', 'XL'],
                'image_url' => "{$assetBase}/source-hoodie-black.webp",
                'hanger_image_url' => "{$assetBase}/source-hoodie-black.webp",
                'is_featured' => true,
                'on_rail' => true,
                'rail_order' => 5,
            ],
            [
                'category' => 'sweatshirts',
                'name' => 'Verdo Sweatshirt Plus',
                'slug' => 'sweatshirt-plus',
                'sku' => 'SNSZ-SWT-006',
                'subtitle' => 'SenSz Studio',
                'description' => 'Structured bottle-green hooded pullover finished with cream varsity embroidery across the chest and double-lined hood.',
                'fabric_details' => '100% Brushed Cotton Fleece · 480 GSM',
                'color_name' => 'Bottle Green',
                'color_hex' => '#1F3A2B',
                'price' => 199,
                'compare_price' => 230,
                'stock' => 14,
                'sizes' => ['S', 'L', 'M', 'XL'],
                'image_url' => "{$assetBase}/source-sweatshirt-plus.webp",
                'hanger_image_url' => "{$assetBase}/source-sweatshirt-plus.webp",
                'is_featured' => true,
                'on_rail' => true,
                'rail_order' => 6,
            ],
            [
                'category' => 'hoodies',
                'name' => 'Studio Heather Hoodie',
                'slug' => 'hoodie',
                'sku' => 'SNSZ-HDY-007',
                'subtitle' => 'SenSz Studio',
                'description' => 'Oversized heather-grey heavyweight hoodie with bold editorial typography and structured ribbed cuffs.',
                'fabric_details' => '85% Cotton · 15% Recycled Poly Fleece',
                'color_name' => 'Heather Grey',
                'color_hex' => '#A6A6A6',
                'price' => 199,
                'compare_price' => null,
                'stock' => 18,
                'sizes' => ['S', 'L', 'M', 'XL'],
                'image_url' => "{$assetBase}/source-hoodie.webp",
                'hanger_image_url' => "{$assetBase}/source-hoodie.webp",
                'is_featured' => true,
                'on_rail' => true,
                'rail_order' => 7,
            ],
            [
                'category' => 'footwear',
                'name' => 'Luka 5',
                'slug' => 'air-jordan-12-retro-copy',
                'sku' => 'SNSZ-FTW-008',
                'subtitle' => 'SenSz Footwear',
                'description' => 'Minimalist triple-black smooth leather low-top anchored by a crisp chalk-white architectural cupsole.',
                'fabric_details' => 'Smooth Calfskin Leather · Cupsole',
                'color_name' => 'Obsidian / White',
                'color_hex' => '#181818',
                'price' => 149,
                'compare_price' => null,
                'stock' => 7,
                'sizes' => ['40', '41', '42', '43', '44', '45', '46'],
                'image_url' => "{$assetBase}/source-air-jordan-12-retro-copy.webp",
                'hanger_image_url' => "{$assetBase}/source-air-jordan-12-retro-copy.webp",
                'is_featured' => true,
                'on_rail' => true,
                'rail_order' => 8,
            ],
        ];

        $products = [];
        foreach ($productsData as $item) {
            $catSlug = $item['category'];
            unset($item['category']);
            $item['category_id'] = $categories[$catSlug]->id;
            $products[$item['slug']] = Product::updateOrCreate(['slug' => $item['slug']], $item);
        }

        // 4. Exact 6 Runway Looks (Transparent Cut-out Models)
        $looksData = [
            [
                'title' => 'The City Edit',
                'slug' => 'look-01-the-city-edit',
                'season' => 'LOOK 01 · SENSZ RUNWAY',
                'subtitle' => 'A charcoal knit and easy denim.',
                'model_image_url' => "{$assetBase}/model-1-640.webp",
                'display_order' => 1,
                'products' => ['tatum-5-orbit-copy', 'tshirt', 'sweatshirt'],
            ],
            [
                'title' => 'Gallery Opening',
                'slug' => 'look-02-gallery-opening',
                'season' => 'LOOK 02 · SENSZ RUNWAY',
                'subtitle' => 'A clean white tee and relaxed denim.',
                'model_image_url' => "{$assetBase}/model-5-640.webp",
                'display_order' => 2,
                'products' => ['tatum-5-orbit', 'hoodie-black', 'tshirt'],
            ],
            [
                'title' => 'Gallery Opening II',
                'slug' => 'look-03-gallery-opening',
                'season' => 'LOOK 03 · SENSZ RUNWAY',
                'subtitle' => 'Olive knitwear. A grounded palette.',
                'model_image_url' => "{$assetBase}/model-4-640.webp",
                'display_order' => 3,
                'products' => ['sweatshirt-plus', 'tatum-5-orbit', 'tshirt'],
            ],
            [
                'title' => 'Studio Day',
                'slug' => 'look-04-studio-day',
                'season' => 'LOOK 04 · SENSZ RUNWAY',
                'subtitle' => 'Black, white and laid-back denim.',
                'model_image_url' => "{$assetBase}/model-6-640.webp",
                'display_order' => 4,
                'products' => ['hoodie-black', 'tatum-5-orbit-copy', 'tshirt'],
            ],
            [
                'title' => 'Studio Day II',
                'slug' => 'look-05-studio-day',
                'season' => 'LOOK 05 · SENSZ RUNWAY',
                'subtitle' => 'Burgundy layers. A tailored perspective.',
                'model_image_url' => "{$assetBase}/model-3-640.webp",
                'display_order' => 5,
                'products' => ['sweatshirt', 'tatum-5-orbit', 'tshirt'],
            ],
            [
                'title' => 'Studio Day III',
                'slug' => 'look-06-studio-day',
                'season' => 'LOOK 06 · SENSZ RUNWAY',
                'subtitle' => 'A grey crew and your favourite denim.',
                'model_image_url' => "{$assetBase}/model-2-640.webp",
                'display_order' => 6,
                'products' => ['hoodie', 'air-jordan-12-retro-copy', 'tshirt'],
            ],
        ];

        foreach ($looksData as $lookItem) {
            $productSlugs = $lookItem['products'];
            unset($lookItem['products']);
            $look = Look::updateOrCreate(['slug' => $lookItem['slug']], $lookItem);
            $sync = [];
            foreach ($productSlugs as $idx => $pSlug) {
                if (isset($products[$pSlug])) {
                    $sync[$products[$pSlug]->id] = ['sort_order' => $idx];
                }
            }
            $look->products()->sync($sync);
        }

        // 5. Seeded Orders for Admin Analytics
        if (Order::count() === 0) {
            $demoOrders = [
                [
                    'order_number' => 'SNSZ-89412A',
                    'user_id' => $customer1->id,
                    'customer_name' => 'Elena Vance',
                    'customer_email' => 'customer@sensz.store',
                    'customer_phone' => '+1 917 555 0148',
                    'shipping_address' => '88 Crosby Street',
                    'city' => 'New York',
                    'country' => 'United States',
                    'postal_code' => '10012',
                    'payment_method' => 'card',
                    'payment_status' => 'paid',
                    'status' => 'delivered',
                    'items' => [
                        ['slug' => 'tatum-5-orbit-copy', 'size' => '42', 'qty' => 1],
                        ['slug' => 'tshirt', 'size' => 'M', 'qty' => 1],
                        ['slug' => 'sweatshirt', 'size' => 'L', 'qty' => 1],
                    ],
                ],
                [
                    'order_number' => 'SNSZ-74209B',
                    'user_id' => $customer2->id,
                    'customer_name' => 'Marcus Lindqvist',
                    'customer_email' => 'marcus@sensz.co',
                    'customer_phone' => '+46 70 123 4567',
                    'shipping_address' => 'Biblioteksgatan 11',
                    'city' => 'Stockholm',
                    'country' => 'Sweden',
                    'postal_code' => '111 46',
                    'payment_method' => 'apple_pay',
                    'payment_status' => 'paid',
                    'status' => 'shipped',
                    'items' => [
                        ['slug' => 'hoodie-black', 'size' => 'L', 'qty' => 1],
                        ['slug' => 'tatum-5-orbit', 'size' => '43', 'qty' => 1],
                    ],
                ],
                [
                    'order_number' => 'SNSZ-61538C',
                    'user_id' => $customer1->id,
                    'customer_name' => 'Elena Vance',
                    'customer_email' => 'customer@sensz.store',
                    'customer_phone' => '+1 917 555 0148',
                    'shipping_address' => '88 Crosby Street',
                    'city' => 'New York',
                    'country' => 'United States',
                    'postal_code' => '10012',
                    'payment_method' => 'card',
                    'payment_status' => 'paid',
                    'status' => 'processing',
                    'items' => [
                        ['slug' => 'sweatshirt-plus', 'size' => 'M', 'qty' => 1],
                        ['slug' => 'air-jordan-12-retro-copy', 'size' => '41', 'qty' => 1],
                    ],
                ],
                [
                    'order_number' => 'SNSZ-50921D',
                    'user_id' => null,
                    'customer_name' => 'Sophia Laurent',
                    'customer_email' => 'sophia@atelier-paris.fr',
                    'customer_phone' => '+33 6 12 34 56 78',
                    'shipping_address' => '18 Rue des Francs-Bourgeois',
                    'city' => 'Paris',
                    'country' => 'France',
                    'postal_code' => '75003',
                    'payment_method' => 'card',
                    'payment_status' => 'paid',
                    'status' => 'pending',
                    'items' => [
                        ['slug' => 'hoodie', 'size' => 'S', 'qty' => 1],
                        ['slug' => 'tshirt', 'size' => 'S', 'qty' => 1],
                    ],
                ],
            ];

            foreach ($demoOrders as $orderData) {
                $items = $orderData['items'];
                unset($orderData['items']);
                $subtotal = 0;
                $prepared = [];
                foreach ($items as $it) {
                    $p = $products[$it['slug']];
                    $line = $p->price * $it['qty'];
                    $subtotal += $line;
                    $prepared[] = [
                        'product_id' => $p->id,
                        'product_name' => $p->name,
                        'product_image' => $p->image_url,
                        'size' => $it['size'],
                        'quantity' => $it['qty'],
                        'unit_price' => $p->price,
                        'line_total' => $line,
                    ];
                }
                $shipping = $subtotal >= 350 ? 0 : 18;
                $order = Order::create([
                    ...$orderData,
                    'subtotal' => $subtotal,
                    'shipping_cost' => $shipping,
                    'discount' => 0,
                    'total' => $subtotal + $shipping,
                ]);
                foreach ($prepared as $line) {
                    $order->items()->create($line);
                }
            }
        }
    }
}
