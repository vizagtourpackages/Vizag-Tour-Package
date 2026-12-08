import { pageMetadata } from "@/lib/seo";
import SectionHeading from "@/components/SectionHeading";
import ResortListClient from "./ResortListClient";
import { createPublicClient as createClient } from "@/lib/supabase/public";

export const generateMetadata = () => pageMetadata("hotels-and-resorts");

export default async function HotelsPage() {
  const supabase = await createClient();
  const { data: resorts } = await supabase
    .from('hotels_resorts')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  const validResorts = resorts?.filter(r => r.show_on_resorts_page !== false) || [];

  // map Supabase results to Hotel interface expected by HotelCard
  const mappedHotels = validResorts.map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    type: r.category || 'Resorts',
    rating: r.rating || 4.5,
    location: r.location,
    price: r.price_per_night ? `₹${Number(r.price_per_night).toLocaleString("en-IN")}` : (r.price || '₹0'),
    price_label: r.price_label,
    no_of_persons: r.no_of_persons,
    image: r.cover_image_url || 'https://images.unsplash.com/photo-1566073771259-6a8506099945',
    amenities: r.amenities || [],
    reviews: r.reviews || 0,
    area: r.area ?? (r.show_in_araku ? 'araku-valley' : r.show_in_lambasingi ? 'lambasingi' : r.show_in_vanjangi ? 'vanjangi' : 'vizag'),
  }));

  return (
    <div className="bg-warm-white min-h-screen pb-24 pt-5">
      <div className="container-max px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Book Hotels & Resorts in Vizag"
          subtitle="Find the right stay for your journey—from budget-friendly hotels and family stays to premium resorts and beachfront properties across Vizag and nearby destinations."
        />

        <ResortListClient initialHotels={mappedHotels} />
      </div>
    </div>
  );
}
