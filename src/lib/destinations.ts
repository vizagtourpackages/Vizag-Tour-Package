import type { Metadata } from "next";
import { destinationDetails } from "@/data/destinations";
import { createPublicClient } from "@/lib/supabase/public";
import { pageMetadata } from "@/lib/seo";

/** Places that have their own public page, all editable under Admin → Destination Pages. */
export const DESTINATION_SLUGS = ["araku-valley", "lambasingi", "vanjangi", "maredumilli"] as const;
export type DestinationSlug = (typeof DESTINATION_SLUGS)[number];

export const isDestinationSlug = (s: string): s is DestinationSlug =>
  (DESTINATION_SLUGS as readonly string[]).includes(s);

/** Built-in content in the shape of a `destination_pages` row, used until the admin saves the page. */
export function defaultDestination(slug: DestinationSlug) {
  const d = destinationDetails[slug];
  return {
    id: slug as string,
    name: d.name,
    tagline: d.tagline,
    description: d.description,
    highlights: d.highlights,
    best_time_to_visit: d.bestTimeToVisit,
    distance: d.distance,
    elevation: d.elevation || "",
    image_url: "",
    content: "",
    package_ids: [] as string[],
    hotel_ids: [] as string[],
  };
}

/** SEO text: the admin's Global SEO entry, else the built-in text; the share image is the page's own photo. */
export async function destinationMetadata(slug: DestinationSlug): Promise<Metadata> {
  const base = await pageMetadata(slug);
  const { data } = await createPublicClient().from("destination_pages").select("image_url").eq("id", slug).maybeSingle();
  if (!data?.image_url) return base;
  return { ...base, openGraph: { ...base.openGraph, images: [data.image_url] }, twitter: { ...base.twitter, images: [data.image_url] } };
}
