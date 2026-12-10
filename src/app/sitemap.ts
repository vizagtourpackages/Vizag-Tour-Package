import type { MetadataRoute } from "next";
import { createPublicClient } from "@/lib/supabase/public";
import { nowToTheMinute } from "@/lib/format";
import { absoluteUrl } from "@/lib/site";

type Entry = MetadataRoute.Sitemap[number];

const validDate = (v?: string | null) => {
  if (!v) return undefined;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? undefined : d;
};
// path segments must be plain: a stray space, slash or empty value would make an invalid address
const safe = (v?: string | null) => (v && /^[A-Za-z0-9._~-]+$/.test(v) ? v : null);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createPublicClient();
  const nowIso = nowToTheMinute();
  const rows = async (table: string, select: string, extra?: (q: any) => any) => {
    try {
      let q: any = supabase.from(table).select(select).eq("is_published", true);
      if (extra) q = extra(q);
      const { data } = await q;
      return (data || []) as any[];
    } catch {
      return [];
    }
  };

  const [packages, hotels, posts, guides, places, events, devotional, news] = await Promise.all([
    rows("tour_packages", "slug, updated_at"),
    rows("hotels_resorts", "slug, updated_at"),
    rows("blog_posts", "slug, updated_at, published_at, noindex", (q) => q.or(`published_at.is.null,published_at.lte.${nowIso}`)),
    rows("travel_guides", "slug, id, updated_at"),
    rows("places_to_visit", "id, updated_at"),
    rows("upcoming_events", "slug, id, updated_at"),
    rows("top_destinations", "id, updated_at"),
    rows("latest_updates_offers", "slug, created_at", (q) => q.eq("type", "News").not("slug", "is", null)),
  ]);

  const stat = (path: string, priority: number, changeFrequency: Entry["changeFrequency"] = "weekly"): Entry => ({ url: absoluteUrl(path), changeFrequency, priority });
  const dyn = (base: string, key: string | null, updated: string | null | undefined, priority: number, changeFrequency: Entry["changeFrequency"]): Entry[] =>
    key ? [{ url: absoluteUrl(`${base}/${key}`), lastModified: validDate(updated), changeFrequency, priority }] : [];

  const list: Entry[] = [
    stat("/", 1, "daily"),
    stat("/tour-packages", 0.9, "daily"),
    stat("/hotels-and-resorts", 0.9, "daily"),
    stat("/travels", 0.8),
    stat("/blog", 0.8, "daily"),
    stat("/travel-guides", 0.6),
    stat("/top-tourist-places", 0.7),
    stat("/devotional", 0.7),
    stat("/news", 0.6),
    stat("/araku-valley", 0.7),
    stat("/lambasingi", 0.7),
    stat("/vanjangi", 0.7),
    stat("/maredumilli", 0.7),
    stat("/itinerary", 0.5),
    stat("/how-it-works", 0.5, "monthly"),
    stat("/about", 0.4, "monthly"),
    stat("/contact", 0.4, "monthly"),
    ...packages.flatMap((p) => dyn("/packages", safe(p.slug), p.updated_at, 0.8, "weekly")),
    ...hotels.flatMap((h) => dyn("/resorts", safe(h.slug), h.updated_at, 0.7, "weekly")),
    ...posts.filter((p) => !p.noindex).flatMap((p) => dyn("/blog", safe(p.slug), p.updated_at || p.published_at, 0.7, "monthly")),
    ...guides.flatMap((g) => dyn("/travel-guides", safe(g.slug) || safe(g.id), g.updated_at, 0.5, "monthly")),
    ...places.flatMap((p) => dyn("/top-tourist-places", safe(p.id), p.updated_at, 0.5, "monthly")),
    ...events.flatMap((e) => dyn("/events", safe(e.slug) || safe(e.id), e.updated_at, 0.4, "monthly")),
    ...news.flatMap((n) => dyn("/news", safe(n.slug), n.created_at, 0.5, "monthly")),
    ...devotional.flatMap((d) => dyn("/devotional", safe(d.id), d.updated_at, 0.5, "monthly")),
  ];

  // each address once
  const seen = new Set<string>();
  return list.filter((e) => (seen.has(e.url) ? false : (seen.add(e.url), true)));
}
