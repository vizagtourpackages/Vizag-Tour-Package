import { siteInfo } from "@/data/siteInfo";

const DEFAULT_NUMBER = siteInfo.whatsapp; // overridden by the number set in admin Settings

/**
 * WhatsApp click-to-chat URL with an optional pre-filled message.
 * Uses the universal wa.me link, which opens the app on iPhone/Android and WhatsApp Web on desktop.
 */
export function waUrl(message?: string, number: string = DEFAULT_NUMBER): string {
  const digits = (number || DEFAULT_NUMBER).replace(/\D/g, "");
  return message ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : `https://wa.me/${digits}`;
}

export const hello = "Hello Vizag Tour Packages,";

/**
 * Ready-made messages so no WhatsApp button opens an empty chat.
 * Each one says what the visitor wants and what the team should reply with.
 */
export const waMessages = {
  general: `${hello}\nI'd like help planning a trip.\nPlease share suitable options and prices. Thank you!`,
  packages: `${hello}\nI'm looking for a tour package from Vizag.\nCould you suggest the best options for my group and share the prices?`,
  hotels: `${hello}\nI'd like help choosing a hotel or resort in Vizag / Araku.\nPlease share available stays and prices for my dates.`,
  travels: `${hello}\nI need a cab / tempo traveller.\nPlease share the available vehicles and the fare for my trip.`,
  fixedPrices: `${hello}\nI'd like to book a trip with fixed fares, a verified driver and no surge charges.\nPlease share vehicle options and the fare for my dates.`,
  destination: (name: string) => `${hello}\nI'm planning a trip to ${name}.\nPlease share the tour packages, stays and prices available.`,
  package: (title: string) => `${hello}\nI'm interested in the "${title}" package.\nPlease share the itinerary, inclusions and availability for my dates.`,
  vehicle: (model: string) => `${hello}\nI'd like to book the ${model}.\nPlease share its availability and the fare for my trip.`,
  hotel: (name: string) => `${hello}\nI'd like to book a stay at ${name}.\nPlease share room availability and prices for my dates.`,
  offer: (title: string, badge?: string, validity?: string) =>
    `${hello}\nI'd like to claim this offer:\n"${title}"${badge ? `\nOffer: ${badge}` : ""}${validity ? `\nValidity: ${validity}` : ""}\nPlease share the price, what is included and how to book.`,
  fare: (journey: string, model: string) => `${hello}\nI'd like the fare for ${journey} in a ${model}.\nPlease confirm the price and availability.`,
  stay: (place: string) => `${hello}\nI'm looking for a stay in ${place}.\nPlease share available hotels and prices for my dates.`,
  trip: (what: string) => `${hello}\nI need ${what}.\nPlease share the available vehicles and a fixed quote.`,
  itinerary: `${hello}\nI'd like to customise your 3-day Vizag itinerary (Vizag city, Araku Valley, Vanjangi / Lambasingi).\nPlease help me plan it for my dates.`,
  article: (title: string) => `${hello}\nI was reading "${title}" and would like help planning this trip.\nPlease share suitable options and prices.`,
};
