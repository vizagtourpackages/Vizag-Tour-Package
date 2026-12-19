import { cache } from "react";
import { createPublicClient as createClient } from "@/lib/supabase/public";
import { siteInfo } from "@/data/siteInfo";

export interface SocialLinks {
  facebook: string;
  instagram: string;
  youtube: string;
  x: string;
  linkedin: string;
}

export interface SiteSettings {
  contact: {
    phone: string; // shown + used for tel: links, e.g. +917780739851
    whatsapp: string; // click-to-chat number, digits with country code
    email: string;
    address: string;
    landline: string;
  };
  socials: SocialLinks;
  hero: {
    packageId: string;
    tile1: { image: string; url: string };
    tile2: { image: string; url: string };
    tile3: { image: string; url: string };
  };
  blogSidebarIds: string[];
  footerDescription: string;
  /** words in the scrolling ribbon under the home hero, and their size */
  marquee: { items: string[]; size: "xs" | "sm" | "md" };
  /** "What we offer" cards on the home page */
  offers: OfferItem[];
  itinerary: { title: string; intro: string; content: string };
}

export interface OfferItem {
  title: string;
  description: string;
  icon: string;
}

export const OFFER_ICONS = ["MapPin", "Plane", "Mountain", "Building", "Users", "Car", "Star", "Camera", "Sunrise", "Utensils"] as const;

export const DEFAULT_MARQUEE = ["Araku Valley", "Rushikonda Beach", "Lambasingi", "Kailasagiri", "Borra Caves", "Simhachalam", "Vanjangi", "Maredumilli", "Yarada Beach", "Katiki Falls", "Submarine Museum", "Tyda", "Ananthagiri"];

export const DEFAULT_OFFERS: OfferItem[] = [
  { title: "Vizag Local Sightseeing", description: "Explore the best of Visakhapatnam with customized sightseeing tours covering beaches, viewpoints, temples, museums, parks, and popular attractions.", icon: "MapPin" },
  { title: "Vizag Airport Transfers", description: "Comfortable airport pickup and drop services with professional drivers, flight monitoring, and convenient transfers to hotels and tourist destinations.", icon: "Plane" },
  { title: "Vizag to Araku Tours", description: "Discover Araku Valley with well-planned tour packages covering Borra Caves, coffee plantations, viewpoints, tribal attractions, and scenic locations.", icon: "Mountain" },
  { title: "Hotels & Stay Packages", description: "Find comfortable stays in Vizag, Araku, Vanjangi, Lambasingi and other destinations with accommodation options to suit different budgets.", icon: "Building" },
  { title: "Group & Family Tour Packages", description: "Travel together with comfortable Sedans, SUVs, Tempo Travellers, Urbania and buses for families, friends, corporate groups and large tours.", icon: "Users" },
];

/** Every key the admin Settings page can write. */
export const SETTING_KEYS = {
  contact_phone: "contact_phone",
  contact_whatsapp: "contact_whatsapp",
  contact_email: "contact_email",
  contact_address: "contact_address",
  contact_landline: "contact_landline",
  social_facebook: "social_facebook",
  social_instagram: "social_instagram",
  social_youtube: "social_youtube",
  social_x: "social_x",
  social_linkedin: "social_linkedin",
  hero_package_id: "hero_package_id",
  hero_image_1: "hero_image_1",
  hero_image_1_url: "hero_image_1_url",
  footer_description: "footer_description",
  hero_image_2: "hero_image_2",
  hero_image_2_url: "hero_image_2_url",
  hero_image_3: "hero_image_3",
  hero_image_3_url: "hero_image_3_url",
  blog_sidebar_packages: "blog_sidebar_packages",
  marquee_items: "marquee_items",
  marquee_size: "marquee_size",
  offer_items: "offer_items",
  itinerary_title: "itinerary_title",
  itinerary_intro: "itinerary_intro",
  itinerary_content: "itinerary_content",
} as const;

export const DEFAULT_SETTINGS: SiteSettings = {
  contact: {
    phone: siteInfo.whatsapp,
    whatsapp: siteInfo.whatsapp,
    email: siteInfo.email,
    address: siteInfo.address,
    landline: siteInfo.landline,
  },
  socials: { facebook: "", instagram: "", youtube: "", x: "", linkedin: "" },
  hero: { packageId: "", tile1: { image: "", url: "" }, tile2: { image: "", url: "" }, tile3: { image: "", url: "" } },
  footerDescription: "A trusted local travel company in Visakhapatnam — sightseeing, devotional and hill-station tours, hotels, cabs and custom holidays at fixed, honest prices.",
  blogSidebarIds: [],
  marquee: { items: DEFAULT_MARQUEE, size: "sm" },
  offers: DEFAULT_OFFERS,
  itinerary: { title: "", intro: "", content: "" },
};

function parseOffers(raw?: string): OfferItem[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v)
      ? v.filter((o) => o && typeof o.title === "string" && o.title.trim()).map((o) => ({ title: String(o.title).trim(), description: String(o.description || "").trim(), icon: String(o.icon || "MapPin") }))
      : [];
  } catch {
    return [];
  }
}

function parseIds(raw?: string): string[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** Reads site_settings with the given client. Falls back to siteInfo so the site never shows blanks. */
export async function readSettings(supabase: { from: (table: string) => any }): Promise<SiteSettings> {
  try {
    const { data } = (await supabase.from("site_settings").select("key, value")) as {
      data: { key: string; value: string | null }[] | null;
    };
    const get = (k: string, d = "") => {
      const row = data?.find((r) => r.key === k);
      return row && typeof row.value === "string" && row.value.trim() !== "" ? row.value.trim() : d;
    };
    const d = DEFAULT_SETTINGS;
    return {
      contact: {
        phone: get(SETTING_KEYS.contact_phone, d.contact.phone),
        whatsapp: get(SETTING_KEYS.contact_whatsapp, d.contact.whatsapp),
        email: get(SETTING_KEYS.contact_email, d.contact.email),
        address: get(SETTING_KEYS.contact_address, d.contact.address),
        landline: get(SETTING_KEYS.contact_landline, d.contact.landline),
      },
      socials: {
        facebook: get(SETTING_KEYS.social_facebook),
        instagram: get(SETTING_KEYS.social_instagram),
        youtube: get(SETTING_KEYS.social_youtube),
        x: get(SETTING_KEYS.social_x),
        linkedin: get(SETTING_KEYS.social_linkedin),
      },
      hero: {
        packageId: get(SETTING_KEYS.hero_package_id),
        tile1: { image: get(SETTING_KEYS.hero_image_1), url: get(SETTING_KEYS.hero_image_1_url) },
        tile2: { image: get(SETTING_KEYS.hero_image_2), url: get(SETTING_KEYS.hero_image_2_url) },
        tile3: { image: get(SETTING_KEYS.hero_image_3), url: get(SETTING_KEYS.hero_image_3_url) },
      },
      blogSidebarIds: parseIds(get(SETTING_KEYS.blog_sidebar_packages)),
      footerDescription: get(SETTING_KEYS.footer_description, d.footerDescription),
      marquee: {
        items: get(SETTING_KEYS.marquee_items) ? get(SETTING_KEYS.marquee_items).split(/\r?\n/).map((t) => t.trim()).filter(Boolean) : d.marquee.items,
        size: (["xs", "sm", "md"].includes(get(SETTING_KEYS.marquee_size)) ? get(SETTING_KEYS.marquee_size) : "sm") as "xs" | "sm" | "md",
      },
      offers: parseOffers(get(SETTING_KEYS.offer_items)).length ? parseOffers(get(SETTING_KEYS.offer_items)) : d.offers,
      itinerary: { title: get(SETTING_KEYS.itinerary_title), intro: get(SETTING_KEYS.itinerary_intro), content: get(SETTING_KEYS.itinerary_content) },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/** Public site: read once per request (cached for a minute, cleared on every admin save). */
export const getSiteSettings = cache(async (): Promise<SiteSettings> => readSettings(await createClient()));
