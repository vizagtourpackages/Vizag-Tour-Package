import { siteInfo } from "@/data/siteInfo";
import { SITE_URL } from "@/lib/site";
import { getSiteSettings } from "@/lib/settings";

/** Local-business structured data (TravelAgency in Visakhapatnam) so search engines can place the business. */
export default async function BusinessSchema() {
  const { contact, socials } = await getSiteSettings();
  const data = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": `${SITE_URL}/#business`,
    name: siteInfo.name,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    image: `${SITE_URL}/og.jpg`,
    description: siteInfo.intro,
    telephone: contact.phone,
    email: contact.email,
    priceRange: "₹₹",
    address: { "@type": "PostalAddress", streetAddress: contact.address, addressLocality: "Visakhapatnam", addressRegion: "Andhra Pradesh", postalCode: "531173", addressCountry: "IN" },
    geo: { "@type": "GeoCoordinates", latitude: 17.6868, longitude: 83.2185 },
    areaServed: ["Visakhapatnam", "Araku Valley", "Lambasingi", "Vanjangi", "Maredumilli"],
    sameAs: Object.values(socials).filter(Boolean),
    aggregateRating: { "@type": "AggregateRating", ratingValue: siteInfo.googleReviews.rating, reviewCount: siteInfo.googleReviews.count },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
