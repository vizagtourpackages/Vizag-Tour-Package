import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSun, Droplets, Sun, Wind } from "lucide-react";

// approximate centres of the hill destinations
const PLACES: Record<string, { lat: number; lon: number }> = {
  "araku-valley": { lat: 18.3273, lon: 82.8775 },
  lambasingi: { lat: 17.8689, lon: 82.4783 },
  vanjangi: { lat: 18.0183, lon: 82.5994 },
  maredumilli: { lat: 17.5836, lon: 81.7167 },
};

function describe(code: number) {
  if (code === 0) return { label: "Clear", Icon: Sun };
  if (code <= 2) return { label: "Partly cloudy", Icon: CloudSun };
  if (code === 3) return { label: "Cloudy", Icon: Cloud };
  if (code <= 48) return { label: "Fog", Icon: CloudFog };
  if (code <= 57) return { label: "Drizzle", Icon: CloudDrizzle };
  if (code <= 67 || (code >= 80 && code <= 82)) return { label: "Rain", Icon: CloudRain };
  if (code >= 95) return { label: "Thunderstorm", Icon: CloudLightning };
  return { label: "Mixed", Icon: Cloud };
}

/** Current weather and the next four days, as a compact block. Hidden when the forecast cannot be loaded. */
export default async function DestinationWeather({ slug }: { slug: string }) {
  const p = PLACES[slug];
  if (!p) return null;
  let data: any;
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=Asia%2FKolkata`;
    const res = await fetch(url, { next: { revalidate: 1800 }, signal: AbortSignal.timeout(2500) });
    if (!res.ok) return null;
    data = await res.json();
  } catch {
    return null;
  }
  const cur = data?.current;
  const daily = data?.daily;
  if (!cur || !daily?.time?.length) return null;
  const now = describe(cur.weather_code);
  const day = (iso: string, i: number) => (i === 0 ? "Today" : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(iso + "T00:00:00Z").getUTCDay()]);

  return (
    <div className="border-t border-ocean/10 pt-4" aria-label="Weather now">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <div className="flex items-center gap-3">
          <now.Icon size={34} className="text-coral" aria-hidden />
          <p className="font-heading text-[1.9rem] leading-none tabular-nums text-ocean">{Math.round(cur.temperature_2m)}°C</p>
          <p className="text-sm text-charcoal/70">{now.label}</p>
        </div>
        <ul className="flex gap-4 text-sm text-charcoal/75">
          <li className="flex items-center gap-1.5"><Droplets size={15} aria-hidden /> {Math.round(cur.relative_humidity_2m)}%</li>
          <li className="flex items-center gap-1.5"><Wind size={15} aria-hidden /> {Math.round(cur.wind_speed_10m)} km/h</li>
        </ul>
      </div>
      <ul className="mt-4 grid grid-cols-5 gap-1 text-center">
        {daily.time.map((t: string, i: number) => {
          const d = describe(daily.weather_code[i]);
          return (
            <li key={t} className="text-xs">
              <p className="font-semibold text-ocean">{day(t, i)}</p>
              <d.Icon size={20} className="mx-auto my-1 text-charcoal/70" aria-label={d.label} />
              <p className="tabular-nums text-charcoal/80">{Math.round(daily.temperature_2m_max[i])}° <span className="text-charcoal/55">{Math.round(daily.temperature_2m_min[i])}°</span></p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
