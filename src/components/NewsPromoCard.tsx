"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useSite } from "@/components/SiteProvider";
import { waMessages } from "@/lib/whatsapp";

export interface NewsPromoData {
  id: string;
  type: string;
  title: string;
  description: string;
  date: string;
  imageUrl: string;
  badgeText?: string;
  linkText: string;
  href: string;
}

export default function NewsPromoCard({ item }: { item: NewsPromoData }) {
  const { wa } = useSite();
  const isNews = item.type === "News";
  const cta = `inline-flex items-center gap-2 text-sm font-bold transition-colors ${isNews ? "text-teal hover:text-teal-dark" : "text-coral hover:text-coral-light"}`;
  const Arrow = <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden />;

  return (
    <div className="group flex flex-col items-stretch overflow-hidden rounded-[28px] border border-charcoal/5 bg-white shadow-card transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-card-hover sm:flex-row">
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-sand sm:aspect-auto sm:min-h-[220px] sm:w-2/5">
        {item.imageUrl && <img src={item.imageUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />}
      </div>

      <div className="flex w-full flex-col justify-center p-5 sm:w-3/5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <span className={`inline-block rounded-full border px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest ${isNews ? "border-teal/20 bg-teal/10 text-teal" : "border-coral/20 bg-coral/10 text-coral"}`}>
            {isNews ? "News" : "Offer"}
          </span>
          <span className="text-xs font-bold tracking-wide text-charcoal/55">{item.date}</span>
        </div>
        <h3 className="mb-3 font-heading text-xl font-bold leading-tight tracking-tight text-charcoal transition-colors group-hover:text-coral sm:text-2xl">{item.title}</h3>
        <p className="mb-5 line-clamp-3 text-sm font-medium leading-relaxed text-charcoal/65 sm:text-base">{item.description}</p>
        <div className="mt-auto pt-2">
          {isNews ? (
            item.href ? <Link href={item.href} className={cta}>{item.linkText} {Arrow}</Link> : null
          ) : (
            // offers have no target page: they open WhatsApp with the offer title filled in
            <a href={wa(waMessages.offer(item.title, item.badgeText, item.date))} target="_blank" rel="noopener noreferrer" className={cta}>{item.linkText} {Arrow}</a>
          )}
        </div>
      </div>
    </div>
  );
}
