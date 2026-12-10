import { Building, Camera, Car, MapPin, Mountain, Plane, Star, Sunrise, Users, Utensils } from "lucide-react";

const ICONS = { MapPin, Plane, Mountain, Building, Users, Car, Star, Camera, Sunrise, Utensils } as const;

export default function OfferIcon({ name, size = 20 }: { name: string; size?: number }) {
  const Icon = (ICONS as Record<string, typeof MapPin>)[name] || MapPin;
  return <Icon size={size} strokeWidth={2} aria-hidden />;
}
