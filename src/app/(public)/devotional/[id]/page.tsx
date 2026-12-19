import { createPublicClient as createClient } from "@/lib/supabase/public";
import Link from "next/link";
import { MapPin, ArrowLeft, Clock } from "lucide-react";
import { Metadata } from "next";
import DestinationCard from "@/components/DestinationCard";
import ScrollCarousel from "@/components/ScrollCarousel";
import RichContent from "@/components/RichContent";
import { EnquiryForm } from "@/components/EnquirySidebar";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data: destination } = await supabase
    .from("top_destinations")
    .select("name, description, image_url")
    .eq("id", id)
    .single();

  if (!destination) {
    return { title: "Destination Not Found" };
  }

  return {
    title: `${destination.name} | Devotional Tours | Vizag Tour Packages`,
    description: destination.description || `Explore ${destination.name} with our comfortable devotional tour packages from Visakhapatnam.`,
    openGraph: {
      images: [destination.image_url],
    }
  };
}

export default async function DevotionalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: destination } = await supabase
    .from("top_destinations")
    .select("*")
    .eq("id", id)
    .single();

  const { data: dbDestinations } = await supabase
    .from("top_destinations")
    .select("*")
    .eq("is_published", true)
    .neq("id", id)
    .order("created_at", { ascending: false })
    .limit(4);

  const displayDestinations = dbDestinations && dbDestinations.length > 0
    ? dbDestinations.map(dest => ({
      id: dest.id,
      name: dest.name,
      description: dest.description,
      category: dest.location || dest.category || 'Destination',
      price: dest.price,
      distance: dest.distance_km ? `${dest.distance_km} from Vizag` : '',
      duration: dest.duration || '',
      imageUrl: dest.image_url || '/placeholder.jpg',
    }))
    : [];

  if (!destination) {
    return (
      <div className="bg-[#FFFBF4] min-h-[60vh] flex flex-col items-center justify-center pt-24 pb-12 px-4">
        <h1 className="text-4xl font-heading font-black text-[#6B5744] mb-4">Destination Not Found</h1>
        <p className="text-[#6B5744]/60 mb-8 text-center max-w-md">We couldn't find the destination you're looking for.</p>
        <Link href="/" className="bg-[#2D6A4F] text-white py-3 px-8 rounded-full font-bold">
          Back to Home
        </Link>
      </div>
    );
  }

  const mainImageUrl = destination.image_url || '/placeholder.jpg';
  const where = destination.location || (destination.distance_km ? `${destination.distance_km} from Vizag` : '');

  return (
    <div className="bg-warm-white pb-20">
      <div className="container-max px-4 pt-6 sm:px-6 lg:px-8">
        <Link href="/devotional" className="mb-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ocean underline underline-offset-4">
          <ArrowLeft size={16} aria-hidden /> All devotional tours
        </Link>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_370px]">
          <article className="min-w-0">
            <div className="grid items-start gap-6 md:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
              <div className="mx-auto w-full max-w-[420px] overflow-hidden rounded-[24px] bg-sand md:max-w-none">
                <img src={mainImageUrl} alt={destination.name} fetchPriority="high" className="aspect-[4/5] w-full object-cover" />
              </div>
              <div className="min-w-0">
                <h1 className="text-balance font-heading font-black text-charcoal">{destination.name}</h1>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-charcoal/75">
                  {where && <li className="flex items-center gap-1.5"><MapPin size={16} className="text-coral" aria-hidden />{where}</li>}
                  {destination.duration && <li className="flex items-center gap-1.5"><Clock size={16} className="text-teal" aria-hidden />{destination.duration}</li>}
                </ul>
                {destination.price && (
                  <p className="mt-4 text-sm text-charcoal/65">Starting from <span className="font-heading text-[1.5rem] text-ocean">{destination.price}</span></p>
                )}
                {destination.description && <p className="mt-4 whitespace-pre-line text-pretty leading-relaxed text-charcoal/75">{destination.description}</p>}
              </div>
            </div>

            {destination.content && (
              <section className="mt-8 rounded-[24px] border border-ocean/8 bg-white p-6 sm:p-8">
                <h2 className="mb-4 font-heading text-charcoal">About {destination.name}</h2>
                <RichContent html={destination.content} />
              </section>
            )}
          </article>

          <aside className="self-start lg:sticky lg:top-28">
            <div className="overflow-hidden rounded-[24px] border border-ocean/8 bg-white p-5 shadow-float sm:p-6">
              <h3 className="mb-4 font-heading text-ocean">Enquire about this trip</h3>
              <EnquiryForm context={destination.name} />
            </div>
          </aside>
        </div>

        {/* Similar Devotionals */}
        {displayDestinations.length > 0 && (
          <div className="mt-12 border-t border-charcoal/10 pt-10">
            <h2 className="font-heading text-3xl font-black text-charcoal mb-8 tracking-tight">Other Devotional Places</h2>
            <ScrollCarousel gap="gap-4">
              {displayDestinations.map((dest) => (
                <div key={dest.id} className="min-w-[280px] w-[280px] sm:w-[calc(33.333%-1rem)] flex-shrink-0 snap-start">
                  <DestinationCard destination={dest as any} basePath="/devotional" />
                </div>
              ))}
            </ScrollCarousel>
          </div>
        )}
      </div>
    </div>
  );
}
