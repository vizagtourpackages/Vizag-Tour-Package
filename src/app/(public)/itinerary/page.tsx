import { pageMetadata } from "@/lib/seo";
import ItineraryClient from "./ItineraryClient";

export const generateMetadata = () => pageMetadata("itinerary");

export default function ItineraryPage() {
  return <ItineraryClient />;
}
