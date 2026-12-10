import { Reveal, SplitWords } from "./Motion";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  centered?: boolean;
  light?: boolean;
  /** Small uppercase label above the title. */
  kicker?: string;
  /** Words of the title rendered as italic sunset accent. Defaults to the last word. */
  accent?: string[];
}

export default function SectionHeading({
  title,
  subtitle,
  centered = true,
  light = false,
  kicker,
  accent,
}: SectionHeadingProps) {
  const words = title.trim().split(" ");
  const accentWords = accent ?? [words[words.length - 1]];

  return (
    <div className={`mb-7 sm:mb-9 w-full ${centered ? "text-center flex flex-col items-center" : ""}`}>
      {kicker && (
        <Reveal>
          <p className={`kicker mb-4 ${light ? "!text-amber" : ""}`}>{kicker}</p>
        </Reveal>
      )}
      <h2
        className={`text-balance font-heading text-[clamp(1.4rem,5vw,2.9rem)] leading-[1.12] max-w-4xl lg:max-w-none lg:text-[clamp(1.7rem,2.6vw,2.7rem)] ${
          light ? "text-white" : "text-ocean"
        }`}
      >
        <SplitWords text={title} accent={accentWords} light={light} />
      </h2>
      {subtitle && (
        <Reveal delay={0.12}>
          <p
            className={`mt-5 max-w-2xl text-[0.98rem] sm:text-[1.05rem] leading-relaxed ${centered ? "mx-auto" : ""} ${
              light ? "text-white/70" : "text-charcoal/65"
            }`}
          >
            {subtitle}
          </p>
        </Reveal>
      )}
    </div>
  );
}
