import { getSiteSettings } from "@/lib/settings";

const SIZE = { xs: "text-[0.74rem] sm:text-[0.82rem]", sm: "text-[0.82rem] sm:text-[0.9rem]", md: "text-[0.95rem] sm:text-[1.05rem]" } as const;

/** Slow, endless place-name ribbon (pure CSS, pauses on hover). Words and size are set in Admin → Settings. */
export default async function Marquee() {
  const { marquee } = await getSiteSettings();
  if (marquee.items.length === 0) return null;
  // repeat short lists so the ribbon never shows a gap
  const base = marquee.items.length < 8 ? [...marquee.items, ...marquee.items, ...marquee.items] : marquee.items;
  const row = [...base, ...base];
  return (
    <div className="overflow-hidden border-y border-ocean/10 bg-sand py-2.5" aria-hidden>
      <div className="flex w-max animate-marquee items-center gap-7 whitespace-nowrap hover:[animation-play-state:paused]" style={{ animationDuration: "42s" }}>
        {row.map((p, i) => (
          <span key={i} className={`flex items-center gap-7 font-heading ${SIZE[marquee.size]} text-ocean/70`}>
            {p}
            <svg width="8" height="8" viewBox="0 0 24 24" className="text-coral" fill="currentColor"><path d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" /></svg>
          </span>
        ))}
      </div>
    </div>
  );
}
