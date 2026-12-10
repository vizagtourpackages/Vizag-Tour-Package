import { pageMetadata } from "@/lib/seo";
import { getSiteSettings } from "@/lib/settings";
import RichContent from "@/components/RichContent";
import ItineraryClient from "./ItineraryClient";

export const generateMetadata = () => pageMetadata("itinerary");

export default async function ItineraryPage() {
  const { itinerary } = await getSiteSettings();
  // an itinerary written in Admin → Settings replaces the built-in one
  if (!itinerary.content.trim()) return <ItineraryClient />;
  return (
    <div className="bg-warm-white pb-20">
      <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6">
        <h1 className="text-balance font-heading text-[clamp(2rem,5vw,3.4rem)] leading-[1.08] text-ocean">{itinerary.title || "Vizag itinerary"}</h1>
        {itinerary.intro && <p className="mt-4 text-pretty text-[1.05rem] leading-relaxed text-charcoal/70">{itinerary.intro}</p>}
        <RichContent html={itinerary.content} className="mt-8" />
      </div>
    </div>
  );
}
