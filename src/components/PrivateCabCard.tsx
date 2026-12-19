import { CarFront, Check } from "lucide-react";

/** The private cab that comes with every package. */
export default function PrivateCabCard() {
  return (
    <div className="flex items-center gap-4 rounded-2xl border-2 border-teal/50 bg-teal/5 p-4">
      <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white text-ocean shadow-sm">
        <CarFront size={26} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-heading text-lg font-bold leading-tight text-charcoal">Sedan / Hatchback (private)</p>
        <p className="mt-0.5 text-xs text-charcoal/65">Included by default. Choose a larger vehicle when you book.</p>
      </div>
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-teal text-white" role="img" aria-label="Included">
        <Check size={16} strokeWidth={3} aria-hidden />
      </span>
    </div>
  );
}
