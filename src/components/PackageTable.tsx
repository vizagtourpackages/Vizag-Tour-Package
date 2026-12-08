import Link from "next/link";
import { areaLabel, stayLegs } from "@/lib/areas";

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

/** "1 night in Vizag + 1 night in Lambasingi", or a day trip. */
function overnights(pkg: Pkg) {
  const legs = stayLegs(pkg.stay_plan);
  if (!legs.length) return "Day trip, no overnight stay";
  return legs.map((l) => `${l.nights} night${l.nights > 1 ? "s" : ""} in ${areaLabel(l.area)}`).join(" + ");
}

function route(pkg: Pkg) {
  const legs = stayLegs(pkg.stay_plan);
  const stops = legs.length ? legs.map((l) => areaLabel(l.area)) : (pkg.destination_tags?.length ? pkg.destination_tags : pkg.highlights || []).slice(0, 4);
  return stops.length ? stops.join(" → ") : "Vizag";
}

/** Package comparison table. Row order follows the order set in Admin → Tour Packages. */
export default function PackageTable({ packages }: { packages: Pkg[] }) {
  const rows = packages.filter((p) => p.slug);
  if (!rows.length) return null;
  const unit = (p: Pkg) => (p.price_label || "per couple").toLowerCase().replace(/^per\s+/, "");

  return (
    <section aria-labelledby="package-table-heading" className="mx-auto mt-16 max-w-[1100px]">
      <h2 id="package-table-heading" className="text-balance font-heading text-[clamp(1.5rem,4.4vw,2.4rem)] leading-[1.12] text-ocean">
        Compare our tour packages
      </h2>
      <p className="mt-2 text-pretty text-[0.95rem] text-charcoal/70">
        Starting prices are {unit(rows[0])}. Sample routes and overnight locations are confirmed by our team when you book.
      </p>

      {/* tablets and desktops */}
      <div className="mt-6 hidden overflow-hidden rounded-2xl border border-ocean/12 bg-white md:block">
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
            {rows.map((p, i) => (
              <tr key={p.slug} className={i % 2 ? "bg-sand/50" : "bg-white"}>
                <th scope="row" className="px-5 py-4 align-top font-semibold">
                  <Link href={`/packages/${p.slug}`} className="text-ocean underline decoration-ocean/30 underline-offset-4 hover:text-coral hover:decoration-coral">{p.title}</Link>
                </th>
                <td className="px-4 py-4 align-top text-charcoal/80">{p.duration}</td>
                <td className="px-4 py-4 align-top tabular-nums text-charcoal/80">
                  {Number(p.price) > 0 ? <>From <span className="font-semibold text-ocean">{rupees(Number(p.price))}</span>/{unit(p).replace(/^per\s+/, "")}</> : "On request"}
                </td>
                <td className="px-4 py-4 align-top text-charcoal/80">{route(p)}</td>
                <td className="px-4 py-4 align-top text-charcoal/80">{overnights(p)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* phones: one card per package, same facts */}
      <ul className="mt-6 space-y-3 md:hidden">
        {rows.map((p) => (
          <li key={p.slug} className="rounded-2xl border border-ocean/12 bg-white p-4">
            <Link href={`/packages/${p.slug}`} className="font-heading text-[1.1rem] leading-snug text-ocean underline decoration-ocean/30 underline-offset-4">{p.title}</Link>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[0.9rem]">
              <dt className="text-charcoal/65">Duration</dt><dd className="text-charcoal/90">{p.duration}</dd>
              <dt className="text-charcoal/65">From</dt>
              <dd className="tabular-nums text-charcoal/90">{Number(p.price) > 0 ? <><span className="font-semibold text-ocean">{rupees(Number(p.price))}</span>/{unit(p).replace(/^per\s+/, "")}</> : "On request"}</dd>
              <dt className="text-charcoal/65">Route</dt><dd className="text-charcoal/90">{route(p)}</dd>
              <dt className="text-charcoal/65">Stay</dt><dd className="text-charcoal/90">{overnights(p)}</dd>
            </dl>
          </li>
        ))}
      </ul>
    </section>
  );
}
