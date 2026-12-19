import { createPublicClient as createClient } from "@/lib/supabase/public";
import Link from "next/link";
import { Check, ChevronRight, Star } from "lucide-react";
import PackageCard from "@/components/PackageCard";
import PackageBookingButton from "@/components/PackageBookingButton";
import PackageBookingSidebar from "@/components/booking/PackageBookingSidebar";
import PackageTabs from "@/components/PackageTabs";
import ReadMore from "@/components/ReadMore";
import StayOptions from "@/components/booking/StayOptions";
import PrivateCabCard from "@/components/PrivateCabCard";
import { applyDisplayPrice, buildStayOptions, withDisplayPrices } from "@/lib/stay";
import { stayLegs } from "@/lib/areas";
import ScrollCarousel from "@/components/ScrollCarousel";
import { siteInfo } from "@/data/siteInfo";
import { Metadata } from "next";

// built on first visit, then served from cache (refreshed every minute and on admin saves)
export const generateStaticParams = async () => [];

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const supabase = await createClient();
  const { data: pkg } = await supabase
    .from("tour_packages")
    .select("title, duration, price, price_label, overview_description, description, destination_tags, meta_title, meta_description, meta_keywords, og_image_url, cover_image_url, image_url")
    .eq("slug", resolvedParams.slug)
    .maybeSingle();

  if (!pkg) {
    return { title: "Package Not Found" };
  }

  const places = (pkg.destination_tags || []).slice(0, 4).join(", ");
  // admin text first; otherwise a description that names the place, the length and the starting price
  const generated = `${pkg.title}: ${pkg.duration || "Vizag tour"} from Visakhapatnam${places ? ` covering ${places}` : ""}.${Number(pkg.price) > 0 ? ` Starting from ₹${Number(pkg.price).toLocaleString("en-IN")} ${(pkg.price_label || "per couple").toLowerCase()}.` : ""} Book with Vizag Tour Packages.`;
  const description = (pkg.meta_description || pkg.overview_description || pkg.description || generated).replace(/\s+/g, " ").trim().slice(0, 300);
  const title = pkg.meta_title || `${pkg.title} | Vizag Tour Package`;
  const image = pkg.og_image_url || pkg.cover_image_url || pkg.image_url;
  return {
    title: { absolute: title },
    description,
    keywords: pkg.meta_keywords || [pkg.title, "vizag tour packages", places].filter(Boolean).join(", "),
    alternates: { canonical: `/packages/${resolvedParams.slug}` },
    openGraph: { title, description, type: "website", images: image ? [image] : undefined },
  };
}

export default async function PackageDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const supabase = await createClient();

  // Fetch current package
  const { data: pkg } = await supabase
    .from("tour_packages")
    .select(`
      *,
      package_itinerary_days (
        *,
        package_itinerary_stops (*)
      )
    `)
    .eq("slug", resolvedParams.slug)
    .single();

  if (!pkg) {
    return (
      <div className="bg-white min-h-[60vh] flex flex-col items-center justify-center pt-24 pb-12 px-4">
        <h1 className="text-4xl font-heading font-black text-charcoal mb-4">Package Not Found</h1>
        <p className="text-charcoal/60 mb-8 text-center max-w-md">We couldn't find the tour package you're looking for. It may have been removed or the link is incorrect.</p>
        <Link href="/tour-packages" className="btn-primary py-3 px-8 rounded-full">
          Browse All Packages
        </Link>
      </div>
    );
  }

  // Fetch similar packages
  let { data: similarPackages } = await supabase
    .from("tour_packages")
    .select("*")
    .eq("is_published", true)
    .neq("slug", resolvedParams.slug)
    .order("created_at", { ascending: false })
    .limit(4);

  const stayOptions = await buildStayOptions(supabase, pkg);
  const shown = applyDisplayPrice(pkg, stayOptions);
  const pkgWithStay = { ...shown, stay_options: stayOptions, stay_legs: stayLegs(pkg.stay_plan) };
  similarPackages = await withDisplayPrices(supabase, similarPackages || []);

  const originalPrice = shown.original_price || shown.mrp;
  const discountPercent = originalPrice && originalPrice > shown.price
    ? Math.round(((originalPrice - shown.price) / originalPrice) * 100)
    : 0;

  return (
    <div className="bg-white min-h-screen pt-6 md:pt-12 pb-24">
      <div className="container-max px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-12">
            {/* Hero: clean photo, then the title block */}
            <header>
              <div className="relative aspect-[16/10] max-h-[480px] w-full overflow-hidden rounded-[28px] bg-sand md:aspect-[16/8]">
                <img src={pkg.cover_image_url || pkg.image_url} alt={pkg.title} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
                <Link href="/tour-packages" className="absolute left-4 top-4 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-bold text-charcoal shadow-sm transition-colors hover:text-teal">
                  <ChevronRight size={14} className="rotate-180" aria-hidden /> All packages
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2">
                {pkg.badge && !pkg.badge.match(/\d+\s*[DN]/i) && (
                  <span className="rounded-full bg-coral px-3 py-1.5 text-xs font-bold text-white">{pkg.badge}</span>
                )}
                <span className="rounded-full bg-teal/15 px-3 py-1.5 text-xs font-bold text-emerald-900">{pkg.duration}</span>
                {pkg.people && <span className="rounded-full bg-sand px-3 py-1.5 text-xs font-bold text-ocean">{pkg.people}</span>}
              </div>
              <h1 className="mt-3 text-balance font-heading text-[clamp(1.6rem,3.6vw,2.6rem)] font-black leading-[1.12] tracking-tight text-charcoal">{pkg.title}</h1>

              {Number(pkg.rating) > 0 && (
                <p className="mt-2.5 flex items-center gap-2 text-sm font-medium text-charcoal/75">
                  <Star size={16} className="fill-amber text-amber" aria-hidden />
                  <span>
                    Rated {pkg.rating}
                    {Number(pkg.review_count) > 0 && ` (${pkg.review_count.toLocaleString('en-IN')} reviews)`}
                  </span>
                </p>
              )}

              {(pkg.overview_description || pkg.description) && (
                <ReadMore collapsed="5.6rem" className="mt-4">
                  <p className="max-w-3xl text-pretty text-[1.02rem] leading-relaxed text-charcoal/75">{pkg.overview_description || pkg.description}</p>
                </ReadMore>
              )}
            </header>

            {/* Quick Info & Highlights */}
            <div>

              {/* Destination Tags / Highlights (Pills) */}
              {(pkg.destination_tags || pkg.highlights) && (pkg.destination_tags?.length > 0 || pkg.highlights?.length > 0) && (
                <div className="mb-8 overflow-hidden relative w-full group/marquee">
                  <h3 className="text-sm font-bold text-charcoal/50 uppercase tracking-wider mb-3">Must Visit Places</h3>
                  <div className="flex gap-2 w-max animate-marquee group-hover/marquee:[animation-play-state:paused] whitespace-nowrap shrink-0">
                    {(pkg.destination_tags || pkg.highlights).map((tag: string, i: number) => (
                      <span
                        key={i}
                        className="px-4 py-2 bg-teal/5 text-teal font-bold text-sm rounded-full tracking-wide capitalize border border-teal/10 shrink-0 inline-block"
                      >
                        {tag}
                      </span>
                    ))}
                    {/* Duplicate for seamless loop */}
                    {(pkg.destination_tags || pkg.highlights).map((tag: string, i: number) => (
                      <span
                        key={`dup-${i}`}
                        className="px-4 py-2 bg-teal/5 text-teal font-bold text-sm rounded-full tracking-wide capitalize border border-teal/10 shrink-0 inline-block"
                      >
                        {tag}
                      </span>
                    ))}
                    {(pkg.destination_tags || pkg.highlights).map((tag: string, i: number) => (
                      <span
                        key={`dup2-${i}`}
                        className="px-4 py-2 bg-teal/5 text-teal font-bold text-sm rounded-full tracking-wide capitalize border border-teal/10 shrink-0 inline-block"
                      >
                        {tag}
                      </span>
                    ))}
                    {(pkg.destination_tags || pkg.highlights).map((tag: string, i: number) => (
                      <span
                        key={`dup3-${i}`}
                        className="px-4 py-2 bg-teal/5 text-teal font-bold text-sm rounded-full tracking-wide capitalize border border-teal/10 shrink-0 inline-block"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Choose Your Stay (from hotels attached to the package) */}
            <PrivateCabCard />

            <StayOptions pkg={pkg} options={stayOptions} legs={stayLegs(pkg.stay_plan)} />

            {/* Custom rate plans (legacy) – only when no hotels are attached */}
            {stayOptions.length === 0 && pkg.rate_plans?.some((p: any) => p?.title && Number(p.price) > 0) && (
              <div className="bg-white rounded-[24px] border border-charcoal/10 overflow-hidden shadow-sm">
                <div className="p-4 sm:p-5 bg-blue-50/50 border-b border-charcoal/10 flex items-center justify-between">
                  <h3 className="font-heading text-lg font-bold text-charcoal">Choose Your Plan</h3>
                </div>
                <div className="divide-y divide-charcoal/10">
                  {pkg.rate_plans.filter((p: any) => p?.title && Number(p.price) > 0).map((plan: any, i: number) => {
                    const planMrp = plan.mrp || plan.originalPrice;
                    const planPrice = plan.price || 0;
                    const planDiscount = planMrp && planMrp > planPrice
                      ? Math.round(((planMrp - planPrice) / planMrp) * 100)
                      : 0;

                    return (
                      <div key={i} className="p-4 sm:p-5 hover:bg-gray-50 transition-colors">
                        <div className="grid grid-cols-[1fr_auto] gap-x-4 sm:gap-x-6 gap-y-3 sm:gap-y-2 items-center">

                          {/* Row 1, Col 1: Title & Badges */}
                          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pr-2">
                            <h4 className="font-heading text-sm sm:text-base font-bold text-charcoal leading-tight">
                              {plan.title}
                            </h4>
                            {plan.is_best_value && (
                              <span className="px-1.5 sm:px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[9px] sm:text-[10px] font-bold rounded-full uppercase tracking-wider border border-emerald-200">
                                Our lowest price
                              </span>
                            )}
                            {plan.badge && !plan.is_best_value && (
                              <span className="px-1.5 sm:px-2 py-0.5 bg-blue-100 text-blue-700 text-[9px] sm:text-[10px] font-bold rounded-full uppercase tracking-wider border border-blue-200">
                                {plan.badge}
                              </span>
                            )}
                          </div>

                          {/* Row 1, Col 2: Prices */}
                          <div className="text-right">
                            {planMrp && planDiscount > 0 && (
                              <div className="flex items-center justify-end gap-1 mb-0.5 whitespace-nowrap">
                                <span className="text-[10px] sm:text-xs text-charcoal/40 line-through font-medium">
                                  ₹{planMrp.toLocaleString('en-IN')}
                                </span>
                                <span className="px-1 sm:px-1.5 py-0.5 bg-emerald-50 text-emerald-600 text-[8px] sm:text-[10px] font-bold rounded uppercase tracking-wider">
                                  {planDiscount}% OFF
                                </span>
                              </div>
                            )}
                            <div className="flex items-baseline justify-end gap-1">
                              <span className="text-lg sm:text-xl font-black font-heading text-charcoal tracking-tight leading-none">
                                ₹{planPrice.toLocaleString('en-IN')}
                              </span>
                              <span className="text-[8px] sm:text-[9px] text-charcoal/50 font-bold uppercase leading-none">/{pkg.price_label || 'couple'}</span>
                            </div>
                          </div>

                          {/* Row 2, Col 1: Features */}
                          <div className="self-start pr-2">
                            {plan.features && plan.features.length > 0 && (
                              <div className="flex flex-wrap gap-x-3 sm:gap-x-4 gap-y-1.5 mt-0.5">
                                {plan.features.map((feat: string, fIdx: number) => (
                                  <div key={fIdx} className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs text-charcoal/70 shrink-0">
                                    <Check size={10} className="text-teal sm:w-3 sm:h-3" />
                                    <span>{feat}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Row 2, Col 2: Button */}
                          <div className="self-end text-right min-w-[100px] sm:min-w-[130px] [&>button]:w-full [&>button]:py-1.5 sm:[&>button]:py-2 [&>button]:text-xs sm:[&>button]:text-sm">
                            <PackageBookingButton pkg={pkg} plan={plan} />
                          </div>

                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Mobile Booking Card (shown after Rate Plans, hidden on desktop) */}
            <div className="block lg:hidden">
              <PackageBookingSidebar pkg={pkgWithStay} originalPrice={originalPrice} discountPercent={discountPercent} />
            </div>

            {/* Package Tabs (Summary, Itinerary, Hotels) */}
            <PackageTabs pkg={pkg} />

          </div>

          {/* Sidebar / Sticky Booking Card */}
          <div className="hidden lg:block lg:col-span-1">
            <div className="sticky top-24">
              <PackageBookingSidebar pkg={pkgWithStay} originalPrice={originalPrice} discountPercent={discountPercent} />
            </div>
          </div>
        </div>

        {/* Similar Packages */}
        {similarPackages && similarPackages.length > 0 && (
          <div className="mt-12 pt-12 border-t border-charcoal/10">
            <h2 className="font-heading text-3xl font-black text-charcoal mb-6 tracking-tight">You might also like</h2>
            <ScrollCarousel gap="gap-3 md:gap-4" wide>
              {similarPackages.map((p: any) => (
                <div key={p.id} className="w-[320px] sm:w-[320px] md:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1rem)] flex-shrink-0 snap-start h-auto flex flex-col">
                  <PackageCard
                    pkg={{
                      id: p.slug,
                      slug: p.slug,
                      title: p.title,
                      price: p.price,
                      priceLabel: p.price_label,
                      duration: p.duration,
                      people: p.people,
                      badge: p.badge,
                      highlights: p.highlights || [],
                      destination_tags: p.destination_tags || [],
                      includes: p.includes || [],
                      excludes: p.excludes || [],
                      category: p.category as any,
                      imageUrl: p.cover_image_url || p.image_url,
                      imageGradient: "from-sky-400 to-teal-500", // fallback
                      originalPrice: p.original_price || p.mrp,
                      rating: p.rating,
                      review_count: p.review_count
                    }}
                  />
                </div>
              ))}
            </ScrollCarousel>
          </div>
        )}
      </div>
    </div>
  );
}
