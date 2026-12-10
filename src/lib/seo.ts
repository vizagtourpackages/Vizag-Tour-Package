import type { Metadata } from "next";
import { createPublicClient } from "@/lib/supabase/public";

export type PageSeoKey =
  | "home" | "tour-packages" | "hotels-and-resorts" | "travels" | "araku-valley" | "vanjangi"
  | "lambasingi" | "maredumilli" | "itinerary" | "about" | "contact"
  | "devotional" | "top-tourist-places" | "travel-guides" | "blog" | "how-it-works";

export const PAGE_SEO: Record<PageSeoKey, { path: string; name: string; title: string; keywords: string; description: string }> = {
  home: {
    path: "/", name: "Home",
    title: "Vizag Tour Packages | Best Visakhapatnam Tours & Travel Agency",
    keywords: "vizag tour packages, vizag travels, vizag best travel agency",
    description: "Explore the Vizag tour packages at affordable prices. Book best Visakhapatnam sightseeing tours & travels covering Araku, Vanjangi, Lambasingi.",
  },
  "tour-packages": {
    path: "/tour-packages", name: "Tour Packages",
    title: "Vizag Best Tour Packages - Araku | Vanjangi | Lambasingi",
    keywords: "vizag best tour packages, Budget Vizag Tour Packages, vizag to araku tour packages",
    description: "We provide the budget-friendly Vizag best tour packages, including local sightseeing, Araku Valley, Vanjangi, Lambasingi & Maredumalli tours.",
  },
  "hotels-and-resorts": {
    path: "/hotels-and-resorts", name: "Hotels & Resorts",
    title: "Vizag Hotels & Resorts Booking | Best Deals & Lowest Prices",
    keywords: "Vizag Hotels Booking, Budget Hotels in Vizag, Best Resorts in Vizag",
    description: "Book the best hotels and beachside resorts in Vizag at affordable prices. Explore top-rated stays, easily book your perfect stay in Visakhapatnam.",
  },
  travels: {
    path: "/travels", name: "Travels",
    title: "Vizag Travels | Best Cab Services, Local Tours & Araku Trips",
    keywords: "Vizag Travels, Travels in Vizag, Best Travels in Vizag, Vizag Cab Services",
    description: "Book the best Vizag travels at affordable prices! Get budget-friendly cars, SUV, Innova, Urbania Tempo Traveler services for Vizag local sightseeing.",
  },
  "araku-valley": {
    path: "/araku-valley", name: "Araku Valley",
    title: "Vizag to Araku Tour Packages | Best Araku Hotels & Resorts",
    keywords: "Araku Valley Tour Packages, Araku Tour Packages from vizag, Araku best resorts",
    description: "Book Vizag to Araku tour packages for couples, families and friends. Explore the best places in Araku Valley with 1-day, 1-night/2-day tour packages.",
  },
  vanjangi: {
    path: "/vanjangi", name: "Vanjangi Hills",
    title: "Vanjangi Sunrise Tour Packages from Vizag | Hotels & Resorts",
    keywords: "Vizag to Vanjangi Tour Packages, Vanjangi Sunrise Tour Package, Vanjangi One Day Trip, Vanjangi best resorts",
    description: "Explore Vanjangi and book the best Vizag to Vanjangi tour packages for couples, friends at affordable prices. Enjoy Vanjangi sunrise sightseeing.",
  },
  lambasingi: {
    path: "/lambasingi", name: "Lambasingi",
    title: "Lambasingi Tour Packages from Vizag | Hotels & Resorts",
    keywords: "Lambasingi Tour Packages, Lambasingi best resorts, Vizag to Lambasingi travels",
    description: "Best Lambasingi Tour Packages from Vizag for Couples & Families. Explore the Sunrise viewpoint, strawberry farms, boating, kothapalli waterfalls.",
  },
  maredumilli: {
    path: "/maredumilli", name: "Maredumilli",
    title: "Maredumilli Tour Packages from Vizag | Polluru Waterfalls",
    keywords: "Maredumilli Tour Packages from Vizag, Gudisa Sunrise Point Tour, Budget Maredumilli Trips",
    description: "Book affordable Vizag to Maredumilli tour packages and explore Polluru Waterfalls, Gudisa Sunrise Point, scenic forests and beautiful nature spots.",
  },
  itinerary: {
    path: "/itinerary", name: "Itinerary",
    title: "Vizag Local Sightseeing Itinerary | 1 Day Tour Packages",
    keywords: "Vizag One Day Tour Package, Vizag Sightseeing Tour, Vizag Local Tour Itinerary, Visakhapatnam Local Sightseeing",
    description: "Explore the best Vizag local sightseeing itinerary covering RK Beach, Kailasagiri, Submarine Museum, Rushikonda Beach, Yarada Beach and popular tourist attractions.",
  },
  about: {
    path: "/about", name: "About Us",
    title: "About Us | Best Vizag Tours, Travels & Tour Packages",
    keywords: "Best budget-friendly travel agency in Vizag, Best tour operator in Visakhapatnam, Vizag Tours and Travels",
    description: "Discover our Vizag-based tours and travels services offering affordable tour packages, local sightseeing, Araku, Vanjangi, Lambasingi and Maredumilli trips, hotel bookings and comfortable vehicle rentals. Explore destinations with us!",
  },
  contact: {
    path: "/contact", name: "Contact Us",
    title: "Contact Us – Book the Best Budget Vizag Tour Packages",
    keywords: "Contact Vizag Tours and Travels, Vizag Travels Contact Number, Contact Vizag travel agency for Araku trips",
    description: "Planning your next holiday or sightseeing trip? Get in touch with our Vizag Tours and Travels team for affordable tour packages, vehicle rentals and hotel bookings.",
  },
  devotional: {
    path: "/devotional", name: "Devotional Tours",
    title: "Devotional Tour Packages from Vizag | Simhachalam & Temple Trips",
    keywords: "devotional tour packages from vizag, simhachalam temple tour, pilgrimage tours visakhapatnam, temple trips from vizag",
    description: "Book devotional tours from Vizag to Simhachalam and nearby temples with comfortable cars, experienced drivers and darshan-friendly itineraries.",
  },
  // pages that were not in the supplied list, written in the same local-search style
  "top-tourist-places": {
    path: "/top-tourist-places", name: "Top Tourist Places",
    title: "Vizag Tourist Places | Best Places to Visit in Visakhapatnam",
    keywords: "places to visit in vizag, vizag tourist places, visakhapatnam sightseeing, RK Beach, Kailasagiri",
    description: "Explore the best places to visit in Vizag: RK Beach, Kailasagiri, Submarine Museum, Rushikonda, Yarada and more. Plan your Visakhapatnam sightseeing with local experts.",
  },
  "travel-guides": {
    path: "/travel-guides", name: "Travel Guides",
    title: "Vizag Travel Guides | Araku, Lambasingi & Visakhapatnam Tips",
    keywords: "vizag travel guide, araku travel tips, visakhapatnam trip planning, best time to visit vizag",
    description: "Practical Vizag travel guides: best time to visit, packing, routes and tips for Araku Valley, Lambasingi, Vanjangi and Visakhapatnam sightseeing.",
  },
  blog: {
    path: "/blog", name: "Blog",
    title: "Vizag Travel Blog | Araku, Lambasingi & Visakhapatnam Stories",
    keywords: "vizag travel blog, araku valley blog, visakhapatnam travel tips, vizag itinerary",
    description: "Travel tips, itineraries and local guides for Visakhapatnam, Araku Valley, Lambasingi, Vanjangi and Maredumilli from the Vizag Tour Packages team.",
  },
  "how-it-works": {
    path: "/how-it-works", name: "How It Works",
    title: "How to Book Vizag Tour Packages, Hotels & Cabs | Vizag Tour Packages",
    keywords: "how to book vizag tour package, vizag cab booking, vizag hotel booking process",
    description: "See how easy it is to book a Vizag tour package, hotel or cab: choose, send your request, get a confirmed quote on WhatsApp.",
  },
};

const ALIASES: Record<string, string[]> = { home: ["home", "/", "index", "homepage"] };

/** Page metadata: the admin's Global SEO entry when one is filled in, otherwise the built-in text. */
export async function pageMetadata(key: PageSeoKey): Promise<Metadata> {
  const base = PAGE_SEO[key];
  let title = base.title;
  let description = base.description;
  let keywords = base.keywords;
  try {
    const slugs = ALIASES[key] || [key, `/${key}`];
    const { data } = await createPublicClient().from("page_seo").select("meta_title, meta_description, meta_keywords").in("page_slug", slugs).limit(1);
    const row = data?.[0];
    if (row?.meta_title?.trim()) title = row.meta_title.trim();
    if (row?.meta_description?.trim()) description = row.meta_description.trim();
    if (row?.meta_keywords?.trim()) keywords = row.meta_keywords.trim();
  } catch {}
  return {
    // absolute: the title is complete as written, so the site-name suffix is not added
    title: { absolute: title },
    description,
    keywords,
    alternates: { canonical: base.path },
    openGraph: { title, description, url: base.path, type: "website", siteName: "Vizag Tour Packages" },
    twitter: { card: "summary_large_image", title, description },
  };
}
