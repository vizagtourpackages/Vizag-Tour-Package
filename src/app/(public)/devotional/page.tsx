import Link from "next/link";
import { createPublicClient as createClient } from "@/lib/supabase/public";
import DestinationCard from "@/components/DestinationCard";
import { sortByDisplayOrder } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { waMessages, waUrl } from "@/lib/whatsapp";
import { getSiteSettings } from "@/lib/settings";

export const generateMetadata = () => pageMetadata("devotional");

export default async function DevotionalIndexPage() {
  const supabase = await createClient();
  const { contact } = await getSiteSettings();
  const { data } = await supabase.from("top_destinations").select("*").eq("is_published", true).order("created_at", { ascending: false });
  const places = sortByDisplayOrder(data || []).map((d: any) => ({
    id: d.id,
    name: d.name,
    description: d.description,
    category: d.location || d.category || "Devotional",
    price: d.price,
    distance: d.distance_km ? `${d.distance_km} from Vizag` : "",
    duration: d.duration || "",
    imageUrl: d.image_url,
    imageGradient: "from-amber-400 to-orange-600",
  }));

  return (
    <div className="bg-warm-white pb-20">
      <section className="px-4 pb-8 pt-10 text-center sm:px-6 lg:px-8">
        <h1 className="text-balance font-heading text-[clamp(2rem,5vw,3.6rem)] leading-[1.08] text-ocean">
          Devotional tours from <span className="text-coral">Vizag</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-pretty text-[1.02rem] leading-relaxed text-charcoal/70">
          Temples and pilgrimage places around Visakhapatnam, with comfortable cars, experienced drivers and itineraries planned around darshan timings.
        </p>
      </section>
      <div className="container-max px-4 sm:px-6 lg:px-8">
        {places.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {places.map((p) => <DestinationCard key={p.id} destination={p as any} basePath="/devotional" />)}
          </div>
        ) : (
          <p className="py-16 text-center text-charcoal/65">Devotional tours are being added. Ask us on WhatsApp for a custom pilgrimage plan.</p>
        )}
        <div className="mt-10 text-center">
          <a href={waUrl(waMessages.destination("a devotional place near Vizag"), contact.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn-coral">Plan a devotional trip</a>
          <p className="mt-4"><Link href="/tour-packages" className="text-sm font-semibold text-ocean underline underline-offset-4">Browse all tour packages</Link></p>
        </div>
      </div>
    </div>
  );
}
