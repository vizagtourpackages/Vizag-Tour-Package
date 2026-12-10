import Link from "next/link";
import type { Metadata } from "next";
import { createPublicClient as createClient } from "@/lib/supabase/public";
import { sortByDisplayOrder } from "@/lib/content";

export const metadata: Metadata = {
  title: { absolute: "Vizag Travel News & Updates | Araku, Lambasingi & Tour Deals" },
  description: "Latest Vizag travel news: new tour packages, road and season updates for Araku, Lambasingi, Vanjangi and Maredumilli.",
  alternates: { canonical: "/news" },
};

export default async function NewsIndexPage() {
  const supabase = createClient();
  const { data } = await supabase.from("latest_updates_offers").select("*").eq("is_published", true).eq("type", "News").order("created_at", { ascending: false });
  const items = sortByDisplayOrder(data || []).filter((n: any) => n.slug);

  return (
    <div className="bg-warm-white pb-20">
      <section className="px-4 pb-8 pt-10 text-center sm:px-6 lg:px-8">
        <h1 className="text-balance font-heading text-[clamp(2rem,5vw,3.4rem)] leading-[1.08] text-ocean">Vizag travel news</h1>
        <p className="mx-auto mt-4 max-w-2xl text-pretty text-[1.02rem] leading-relaxed text-charcoal/70">Updates on packages, seasons and routes around Visakhapatnam and the hills.</p>
      </section>
      <div className="container-max grid gap-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
        {items.map((n: any) => (
          <Link key={n.id} href={`/news/${n.slug}`} className="group overflow-hidden rounded-[26px] border border-ocean/8 bg-white shadow-card transition-shadow hover:shadow-card-hover">
            <div className="aspect-[16/10] bg-sand">{n.image_url && <img src={n.image_url} alt="" loading="lazy" className="h-full w-full object-cover" />}</div>
            <div className="p-5">
              {n.date && <p className="text-xs font-semibold text-charcoal/60">{n.date}</p>}
              <h2 className="mt-1 font-heading text-[1.25rem] leading-snug text-ocean group-hover:text-coral">{n.title}</h2>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-charcoal/70">{n.description}</p>
            </div>
          </Link>
        ))}
        {items.length === 0 && <p className="col-span-full py-16 text-center text-charcoal/65">No news yet. Check back soon.</p>}
      </div>
    </div>
  );
}
