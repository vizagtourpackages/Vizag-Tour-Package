import { pageMetadata } from "@/lib/seo";
import { createPublicClient as createClient } from "@/lib/supabase/public";
import TourPackagesClient from "./TourPackagesClient";
import PackageTable from "@/components/PackageTable";
import { sortByDisplayOrder } from "@/lib/content";
import { withDisplayPrices } from "@/lib/stay";

export const generateMetadata = () => pageMetadata("tour-packages");

export default async function TourPackagesPage() {
  const supabase = await createClient();

  const { data: dbPackages } = await supabase
    .from('tour_packages')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  const validPackages = await withDisplayPrices(
    supabase,
    sortByDisplayOrder(dbPackages?.filter(pkg => pkg.show_on_packages_page !== false) || [])
  );

  const displayPackages = validPackages.length > 0
    ? validPackages.map(pkg => ({
      id: pkg.id,
      slug: pkg.slug,
      title: pkg.title,
      price: pkg.price,
      priceLabel: pkg.price_label,
      duration: pkg.duration,
      people: pkg.people,
      badge: pkg.badge,
      highlights: pkg.highlights || [],
      destination_tags: pkg.destination_tags || [],
      includes: pkg.includes || [],
      excludes: pkg.excludes || [],
      category: pkg.category || pkg.type || '',
      rating: pkg.rating || 0,
      review_count: pkg.review_count || 0,
      rate_plans: pkg.rate_plans || [],
      imageGradient: 'from-teal to-blue-600', // fallback
      imageUrl: pkg.cover_image_url || pkg.image_url,
      originalPrice: pkg.original_price || pkg.mrp
    }))
    : [];

  return (
    <>
      <TourPackagesClient initialPackages={displayPackages} />
      <div className="container-max px-4 pb-20 sm:px-6 lg:px-8">
        <PackageTable packages={validPackages} />
      </div>
    </>
  );
}
