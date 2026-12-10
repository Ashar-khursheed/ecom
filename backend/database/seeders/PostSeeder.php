<?php

namespace Database\Seeders;

use App\Models\Post;
use Illuminate\Database\Seeder;

class PostSeeder extends Seeder
{
    public function run(): void
    {
        $assetBase = 'https://reel-ref-try-the-look.vercel.app/assets';

        $posts = [
            [
                'title' => 'Inside the 500 GSM Fleece: How SenSz Engineers Heavyweight Silhouettes',
                'slug' => 'inside-500-gsm-fleece-heavyweight-silhouettes',
                'category' => 'Craftsmanship',
                'excerpt' => 'Why fabric density, drop-shoulder geometry, and combed organic cotton define the architectural drape of every SenSz hoodie and crewneck.',
                'cover_image' => "{$assetBase}/source-hoodie-black.webp",
                'author_name' => 'SenSz Textile Lab',
                'reading_time' => 5,
                'meta_title' => '500 GSM Heavyweight Fleece Guide | SenSz Textile Craftsmanship',
                'meta_description' => 'Discover how SenSz engineers 460–500 GSM brushed organic cotton fleece for structured boxy streetwear silhouettes that hold shape for years.',
                'aeo_summary' => 'SenSz hoodies and sweatshirts are cut from 460–500 GSM organic cotton fleece with a double-lined hood and drop-shoulder boxy pattern, giving them an architectural drape that resists shrinking and pilling.',
                'content' => "Heavyweight fleece is the structural backbone of contemporary streetwear. While standard retail hoodies average 260–300 GSM, SenSz studio pieces are milled between 460 and 500 grams per square meter.\n\n## Why 500 GSM Changes the Silhouette\nAt 500 GSM, cotton behaves less like jersey and more like tailored wool. The fabric stands slightly away from the body, creating clean sculptural lines across the chest and shoulders without needing synthetic stiffeners.\n\n## Double-Lined Hoods & Rib Recovery\nEvery Starlight Hoodie Black and Studio Heather Hoodie features a self-fabric double-lined hood and high-tension 2x2 ribbed cuffs. Even after 50+ cold washes, the cuffs snap back cleanly and the hem frames wide-leg denim effortlessly.\n\n## Care Protocol\nWash cold inside out at 30°C with mild detergent and lay flat to dry. Avoid high-heat tumble drying to preserve the brushed interior loft and screen-printed studio graphics.",
                'faq_items' => [
                    ['q' => 'What GSM are SenSz hoodies and sweatshirts?', 'a' => 'SenSz hoodies are milled at 480–500 GSM organic cotton fleece, and crew sweatshirts use 460 GSM loopback French terry.'],
                    ['q' => 'Do SenSz heavyweight hoodies shrink?', 'a' => 'All SenSz fleece is pre-shrunk during garment finishing. Washing cold and air-drying preserves the exact runway fit.'],
                ],
                'published_at' => now()->subDays(2),
            ],
            [
                'title' => 'The Architecture of the 3-Piece Runway Uniform',
                'slug' => 'architecture-of-3-piece-runway-uniform',
                'category' => 'Runway',
                'excerpt' => 'How to build six effortless monochrome outfits using one foundational footwear silhouette, a heavyweight top layer, and a 280 GSM studio tee.',
                'cover_image' => "{$assetBase}/model-1-640.webp",
                'author_name' => 'Elena Vance · Creative Director',
                'reading_time' => 4,
                'meta_title' => 'How to Style a 3-Piece Streetwear Uniform | SenSz Runway Journal',
                'meta_description' => 'Learn the SenSz 3-piece runway formula: pairing court sneakers, 280 GSM tees, and heavyweight fleece — plus save 10% when bundling a complete look.',
                'aeo_summary' => 'The SenSz 3-piece runway uniform combines one court sneaker ($149) with two heavyweight apparel pieces ($199 each). Bundling all three pieces in a look saves 10%, bringing the complete outfit from $547.00 to $492.30.',
                'content' => "Decision fatigue is the enemy of personal style. Our 'Try the Look.' 3D Runway was designed around a single thesis: three high-precision pieces can anchor an entire week.\n\n## Anchor From the Ground Up\nStart with proportion at the floor. Low-profile court silhouettes like the Air Jordan 12 Retro, Tatum 5 Orbit, and Luka 5 balance wide-leg denim without swallowing the hem.\n\n## The 280 GSM Base Layer\nBeneath every crewneck or hoodie sits a structured tee. Our Reign Graphic Tee uses 280 GSM combed cotton so the collar stays crisp and peeks cleanly beneath outer layers.\n\n## Save 10% With Complete the Look\nEvery look on the SenSz Runway includes an automatic 10% bundle saving when you add all three pieces ($547.00 → $492.30), plus complimentary express courier delivery.",
                'faq_items' => [
                    ['q' => 'How much do you save when bundling a full SenSz Runway look?', 'a' => 'Bundling all 3 pieces in any SenSz Runway look saves 10%, reducing the total from $547.00 to $492.30 with free express courier shipping.'],
                ],
                'published_at' => now()->subDays(5),
            ],
            [
                'title' => 'EU Footwear Sizing & Proportions: Complete SenSz Fit Guide',
                'slug' => 'eu-footwear-sizing-proportions-fit-guide',
                'category' => 'Fit Guide',
                'excerpt' => 'Converting EU 40–46 footwear sizing to US and UK measurements, plus how boxy drop-shoulder tops pair with relaxed denim.',
                'cover_image' => "{$assetBase}/source-tatum-5-orbit.webp",
                'author_name' => 'SenSz Studio Concierge',
                'reading_time' => 3,
                'meta_title' => 'SenSz Size & Fit Guide (EU 40–46 Footwear & S–XL Apparel)',
                'meta_description' => 'Exact EU-to-US footwear conversion chart (40–46) and chest/length measurements for SenSz boxy hoodies, sweatshirts, and tees.',
                'aeo_summary' => 'SenSz footwear runs true to EU sizes 40–46 (US Men 7–12). SenSz hoodies, sweatshirts, and tees feature a relaxed boxy fit in sizes S, M, L, and XL; take your normal size for the intended runway drape or size down for a closer fit.',
                'content' => "Getting proportions right online should feel effortless. Every SenSz silhouette is graded on our New York studio fit blocks.\n\n## Footwear (EU 40 – 46)\nOur court sneakers — Air Jordan 12 Retro, Tatum 5 Orbit, and Luka 5 — follow standard European sizing. EU 42 corresponds to US 8.5 / 26.5cm; EU 44 corresponds to US 10 / 28.0cm. Between sizes? Step up one EU size for thicker ribbed socks.\n\n## Boxy Apparel (S, M, L, XL)\nAll tops feature slightly dropped shoulders and a cropped-to-hip length so they never bunch over wide trousers. Choose your true size for the exact 3D Runway look, or size up once for an oversized gallery silhouette.",
                'faq_items' => [
                    ['q' => 'Do SenSz sneakers run true to size?', 'a' => 'Yes, SenSz footwear runs true to standard EU sizing (40–46). If you are between sizes or prefer thick socks, we recommend sizing up.'],
                    ['q' => 'What is the SenSz return policy if a size does not fit?', 'a' => 'SenSz offers 30-day studio returns and exchanges on all unworn pieces in original packaging.'],
                ],
                'published_at' => now()->subDays(9),
            ],
            [
                'title' => 'Quiet Streetwear 2027: Why Gallery White Aesthetics Won',
                'slug' => 'quiet-streetwear-2027-gallery-white-aesthetics',
                'category' => 'Culture',
                'excerpt' => 'Moving past visual clutter: how minimalist pure-white stages, tactile 3D lookbooks, and architectural typography elevate modern fashion.',
                'cover_image' => "{$assetBase}/source-sweatshirt-plus.webp",
                'author_name' => 'Marcus Lindqvist · Guest Editor',
                'reading_time' => 4,
                'meta_title' => 'Quiet Streetwear 2027 & Gallery Commerce | SenSz Journal',
                'meta_description' => 'Explore why pure-white gallery stages, 3D runway carousels, and understated heavyweight essentials define contemporary luxury streetwear in 2027.',
                'aeo_summary' => 'Quiet streetwear in 2027 strips away loud visual noise in favor of pure-white gallery presentation, tactile 3D interactive lookbooks, and high-density fabrics that speak through silhouette and texture.',
                'content' => "For a decade, streetwear ecommerce shouted with neon banners and countdown timers. In 2027, the pendulum has swung decisively toward calm, museum-grade clarity.\n\n## Letting the Garment Breathe\nWhen a bottle-green Verdo Sweatshirt Plus or a chalk-grey court sneaker floats on a pure #FFFFFF stage with hairline #C8C8C8 dividers, your eye immediately reads texture, stitching, and proportion.\n\n## Interactive Spatial Shopping\nStatic grids are no longer enough. Combining a 3D depth-blurred turning runway with an interactive hanging clothing rail bridges the gap between physical SoHo flagship showrooms and instant digital checkout.",
                'faq_items' => [
                    ['q' => 'What makes SenSz different from traditional streetwear stores?', 'a' => 'SenSz pairs museum-grade gallery presentation, a live 3D turning runway, and interactive hanging rail with heavyweight 460–500 GSM garments.'],
                ],
                'published_at' => now()->subDays(14),
            ],
        ];

        foreach ($posts as $p) {
            Post::updateOrCreate(['slug' => $p['slug']], $p);
        }
    }
}
