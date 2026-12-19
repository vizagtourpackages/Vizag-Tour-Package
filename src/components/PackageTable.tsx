"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { areaLabel, stayLegs, AREAS } from "@/lib/areas";

type Pkg = {
  slug?: string;
  title: string;
  duration?: string;
  price?: number | string;
  price_label?: string;
  stay_plan?: unknown;
  destination_tags?: string[] | null;
  highlights?: string[] | null;
};

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

function describe(pkg: Pkg) {
  const legs = stayLegs(pkg.stay_plan);
  const nights = legs.reduce((a, l) => a + l.nights, 0) || (parseInt((pkg.duration || "").match(/(\d+)\s*n/i)?.[1] || "0", 10) || 0);
  const stops = legs.length ? legs.map((l) => areaLabel(l.area)) : (pkg.destination_tags?.length ? pkg.destination_tags : pkg.highlights || []).slice(0, 4);
  return {
    nights,
    areas: legs.map((l) => l.area as string),
    route: stops.length ? stops.join(" → ") : "Vizag",
    overnights: legs.length ? legs.map((l) => `${l.nights} night${l.nights > 1 ? "s" : ""} in ${areaLabel(l.area)}`).join(" + ") : "Day trip, no overnight stay",
  };
}

const chip = (on: boolean) =>
  `shrink-0 whitespace-nowrap rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors duration-150 ${on ? "border-ocean bg-ocean text-white" : "border-ocean/20 bg-white text-ocean hover:border-ocean/50"}`;

/** Package comparison table with a place filter, a nights filter and price sorting. */
export default function PackageTable({ packages }: { packages: Pkg[] }) {
  const router = useRouter();
  const all = useMemo(() => packages.filter((p) => p.slug).map((p) => ({ p, ...describe(p) })), [packages]);
  const [place, setPlace] = useState("");
  const [nights, setNights] = useState<number | "">("");
  const [sort, setSort] = useState<"low" | "high">("low");

  const places = AREAS.filter((a) => all.some((r) => r.areas.includes(a.id)));
  const nightOptions = Array.from(new Set(all.map((r) => r.nights))).sort((a, b) => a - b);

  const rows = useMemo(() => {
    const price = (n: number | string | undefined) => (Number(n) > 0 ? Number(n) : Infinity);
    return all
      .filter((r) => (!place || r.areas.includes(place)) && (nights === "" || r.nights === nights))
      .sort((a, b) => (sort === "low" ? price(a.p.price) - price(b.p.price) : price(b.p.price) - price(a.p.price)));
  }, [all, place, nights, sort]);

  if (!all.length) return null;
  const unit = (p: Pkg) => (p.price_label || "per couple").toLowerCase().replace(/^per\s+/, "");
  const fromText = (p: Pkg) => (Number(p.price) > 0 ? <><span className="font-semibold text-ocean">{rupees(Number(p.price))}</span><span className="text-charcoal/65"> / {unit(p)}</span></> : "On request");
  const nightLabel = (n: number) => (n === 0 ? "Day trip" : `${n} night${n > 1 ? "s" : ""}`);

  return (
    <section aria-labelledby="package-table-heading" className="mx-auto mt-12 max-w-[1100px]">
      <h2 id="package-table-heading" className="text-balance font-heading text-[clamp(1.4rem,4.2vw,2.3rem)] leading-[1.12] text-ocean">Compare our tour packages</h2>
      <p className="mt-2 text-pretty text-[0.95rem] text-charcoal/70">Starting prices are {unit(all[0].p)}. Routes and overnight stops are confirmed by our team when you book.</p>

      <div className="mt-5 grid gap-4 md:grid-cols-[minmax(0,13rem)_1fr_auto] md:items-end">
        <div>
          <label htmlFor="pt-place" className="mb-1.5 block text-sm font-bold text-ocean">Location</label>
          <select id="pt-place" value={place} onChange={(e) => setPlace(e.target.value)} className="block min-h-11 w-full rounded-xl border border-ocean/20 bg-white px-3 text-base font-medium text-ocean focus:outline-none focus-visible:ring-2 focus-visible:ring-coral/50">
            <option value="">All locations</option>
            {places.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
          </select>
        </div>
        <fieldset className="min-w-0">
          <legend className="mb-1.5 text-sm font-bold text-ocean">Nights</legend>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 [touch-action:pan-x]">
            <button type="button" aria-pressed={nights === ""} onClick={() => setNights("")} className={chip(nights === "")}>All</button>
            {nightOptions.map((n) => <button key={n} type="button" aria-pressed={nights === n} onClick={() => setNights(n)} className={chip(nights === n)}>{nightLabel(n)}</button>)}
          </div>
        </fieldset>
        <div>
          <label htmlFor="pt-sort" className="mb-1.5 block text-sm font-bold text-ocean">Sort by</label>
          <select id="pt-sort" value={sort} onChange={(e) => setSort(e.target.value as "low" | "high")} className="block min-h-11 w-full rounded-xl border border-ocean/20 bg-white px-3 text-base font-medium text-ocean focus:outline-none focus-visible:ring-2 focus-visible:ring-coral/50">
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </div>
      </div>

      <p role="status" className="mt-3 text-sm text-charcoal/65">{rows.length} package{rows.length === 1 ? "" : "s"}</p>

      {rows.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-ocean/20 bg-white p-8 text-center text-charcoal/70">No package matches these filters. Try another location or nights.</p>
      ) : (
        <>
          {/* tablets and desktops: the whole row opens the package */}
          <div className="mt-4 hidden overflow-hidden rounded-2xl border border-ocean/12 bg-white md:block">
            <table className="w-full border-collapse text-left text-[0.95rem]">
              <caption className="sr-only">Tour packages with duration, starting price, route and overnight stops</caption>
              <thead>
                <tr className="bg-teal/12 text-ocean">
                  <th scope="col" className="px-5 py-4 font-bold">Package</th>
                  <th scope="col" className="px-4 py-4 font-bold">Duration</th>
                  <th scope="col" className="px-4 py-4 font-bold">Starting price</th>
                  <th scope="col" className="px-4 py-4 font-bold">Route</th>
                  <th scope="col" className="px-4 py-4 font-bold">Planned overnight stops</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ocean/10">
                {rows.map(({ p, route, overnights }, i) => (
                  <tr key={p.slug} onClick={() => router.push(`/packages/${p.slug}`)} className={`cursor-pointer transition-colors hover:bg-teal/8 ${i % 2 ? "bg-sand/50" : "bg-white"}`}>
                    <th scope="row" className="px-5 py-4 align-top font-semibold">
                      <Link href={`/packages/${p.slug}`} onClick={(e) => e.stopPropagation()} className="text-ocean underline decoration-ocean/30 underline-offset-4 hover:text-coral">{p.title}</Link>
                    </th>
                    <td className="px-4 py-4 align-top text-charcoal/80">{p.duration}</td>
                    <td className="px-4 py-4 align-top tabular-nums">From {fromText(p)}</td>
                    <td className="px-4 py-4 align-top text-charcoal/80">{route}</td>
                    <td className="px-4 py-4 align-top text-charcoal/80">{overnights}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* phones: a tappable card per package, duration under the price */}
          <ul className="mt-4 space-y-3 md:hidden">
            {rows.map(({ p, route, overnights }) => (
              <li key={p.slug}>
                <Link href={`/packages/${p.slug}`} className="block rounded-2xl border border-ocean/12 bg-white p-4 transition-colors active:bg-sand/60">
                  <span className="block font-heading text-[1.05rem] leading-snug text-ocean">{p.title}</span>
                  <span className="mt-2 block tabular-nums text-[0.95rem]">From {fromText(p)}</span>
                  <span className="mt-0.5 block text-sm text-charcoal/65">{p.duration}</span>
                  <span className="mt-2 block text-[0.88rem] text-charcoal/80">{route}</span>
                  <span className="block text-[0.88rem] text-charcoal/65">{overnights}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
