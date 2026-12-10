/** Card data for a latest_updates_offers row. News opens its own page; an offer opens WhatsApp (see NewsPromoCard). */
export function mapNewsOffer(item: any) {
  return {
    id: item.id as string,
    type: item.type as string,
    title: item.title as string,
    description: item.description as string,
    badgeText: item.badge_text as string | undefined,
    date: item.date as string,
    imageUrl: item.image_url as string,
    linkText: (item.link_text as string) || (item.type === "News" ? "Read more" : "Claim this offer"),
    href: item.type === "News" && item.slug ? `/news/${item.slug}` : ((item.href as string) || ""),
  };
}
