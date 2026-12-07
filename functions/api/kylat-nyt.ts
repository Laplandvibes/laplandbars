/**
 * /api/kylat-nyt — etusivun aloituksen (Minne iltaa istumaan?) sää ja tämän yön revontuliarvio yhdeksälle baarikylälle yhdellä
 * haulla (7.12.2026). Malli: laplandnaturen /api/puistot-nyt ja hubin /api/lappi-nyt.
 *
 *  - Lämpötila ja taivas: Ilmatieteen laitoksen tuntiennuste kylään appin workerin `/api/weather`-reitiltä (sama lähde kuin appin
 *    ja hubin nyt-ruuduissa), kuluvan tunnin rivi.
 *  - Revontulet tänä yönä: laskettu arvio (appin ja hubin sama kaava, src/lib/kylat/aurora.ts) NOAA:n Kp-ennusteesta (appin
 *    `/api/aurora`, yksi kutsu) ja saman tuntiennusteen pilvisyydestä. Ei pimeää tuntia (kesä) ⇒ `pimea: false`.
 *
 * Ei syötettä: pisteet ovat heron omat (src/components/heroKylat/data.ts), joten välimuistiavaimia on yksi. Reunavälimuisti
 * 30 min, selain 10 min. Lähteet ovat ilmaisia avoimia rajapintoja (FMI CC BY 4.0, NOAA SWPC julkinen, appin worker
 * välimuisteineen); maksullista kutsua ei ole. Puuttuva arvo on null, ja sivu jättää sen silloin pois.
 */
import { auroraTonight, skyFamily, type KpBlock, type WeatherHour } from '../../src/lib/kylat/aurora';
import { KYLAT } from '../../src/components/heroKylat/data';

const LIVE_API = 'https://app.laplandvibes.com';
/** Appin worker hakee pisteelle FMI:n ennusteen: välimuistiton solu vastaa joskus vasta 6–8 s:ssa (naturen koeajo 7.12.2026). */
const AIKARAJA_MS = 9_000;
const SELAIN_S = 600;
const REUNA_S = 1800;
/** Vajaa vastaus (jokin kylä ilman lämpötilaa) pidetään vain 2 min, jotta seuraava lukija hakee puuttuvat uudelleen. */
const VAJAA_S = 120;

interface KylaNyt {
  /** Lämpötila kuluvalle tunnille (°C), FMI:n ennuste. */
  t: number | null;
  /** Taivas (clear, partly, cloudy, fog, rain, freezing, snow, sleet, thunder) tai null. */
  type: string | null;
  /** Tämän yön paras tunti, 0–100, tai null kun arviota ei voi laskea. */
  revontulet: number | null;
  /** Onko tulevassa yössä pimeää tuntia (false = valoisa kesäyö; null = ennuste puuttuu, ei tiedetä). */
  pimea: boolean | null;
}

function vastaa(body: unknown, status: number, cacheControl: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cacheControl },
  });
}

function reunaValimuisti(): Cache | undefined {
  return typeof caches === 'undefined' ? undefined : (caches as unknown as { default?: Cache }).default;
}

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(AIKARAJA_MS), headers: { accept: 'application/json' } });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

const saa = (lat: number, lng: number) =>
  getJson<{ forecast?: WeatherHour[] }>(`${LIVE_API}/api/weather?lat=${lat.toFixed(2)}&lng=${lng.toFixed(2)}`);

/** Kuluvan tunnin rivi: viimeisin alkanut tunti, tai ensimmäinen jos kaikki ovat tulevia. */
function nytRivi(hours: readonly WeatherHour[], now: number): WeatherHour | null {
  let rivi: WeatherHour | null = null;
  for (const h of hours) {
    if (Date.parse(h.t) <= now) rivi = h;
    else break;
  }
  return rivi ?? hours[0] ?? null;
}

export const onRequestGet: PagesFunction = async (context) => {
  const url = new URL(context.request.url);
  const avain = new Request(`${url.origin}/api/kylat-nyt`);
  const valimuisti = reunaValimuisti();
  if (valimuisti) {
    try {
      const osuma = await valimuisti.match(avain);
      if (osuma) {
        const j = (await osuma.json()) as { kylat?: Record<string, KylaNyt> };
        const taysi = Object.values(j.kylat ?? {}).every((p) => p.t != null);
        return vastaa(j, 200, `public, max-age=${taysi ? SELAIN_S : VAJAA_S}`);
      }
    } catch {
      // Välimuisti on vain nopeutus.
    }
  }

  const [eka, aurora] = await Promise.all([
    Promise.all(KYLAT.map((k) => saa(k.lat, k.lng))),
    getJson<{ kpForecast?: KpBlock[] | null }>(`${LIVE_API}/api/aurora?lat=67.50&lng=26.50`),
  ]);
  // Hetkellinen aikakatkaisu ei saa jättää kylää ilman säätä: puuttuvat haetaan kerran uudelleen (hubin 19.11. oppi).
  const saat = await Promise.all(KYLAT.map((k, i) => (eka[i]?.forecast?.length ? eka[i] : saa(k.lat, k.lng))));
  const kp = aurora?.kpForecast ?? null;
  const now = Date.now();

  const kylat: Record<string, KylaNyt> = {};
  KYLAT.forEach((k, i) => {
    const hours = saat[i]?.forecast ?? [];
    const rivi = nytRivi(hours, now);
    const yo = hours.length ? auroraTonight(hours, kp, k.lat, k.lng, new Date(now)) : null;
    const t = rivi && typeof rivi.temp === 'number' && Number.isFinite(rivi.temp) ? Math.round(rivi.temp * 10) / 10 : null;
    kylat[k.slug] = {
      t,
      type: rivi ? skyFamily(rivi.symbol) : null,
      revontulet: kp && yo ? yo.pct : null,
      // Puuttuva ennuste ei ole valoisa yö: ilman tunteja ei tiedetä, ja sivu jättää revontulirivin silloin pois.
      pimea: yo && hours.length ? yo.hours.some((h) => h.sky === 'dark') : null,
    };
  });
  const loytyi = Object.values(kylat).filter((p) => p.t != null).length;
  // Jos appin worker ei vastannut lainkaan, vastausta ei tallenneta välimuistiin: seuraava lukija yrittää uudelleen.
  if (loytyi === 0) return vastaa({ virhe: 'säätä ei saatu', aika: new Date().toISOString(), kylat }, 502, 'no-store');

  const vastaus = { aika: new Date().toISOString(), kylat };
  const taysi = loytyi === KYLAT.length;
  if (valimuisti) {
    try {
      context.waitUntil?.(valimuisti.put(avain, vastaa(vastaus, 200, `public, max-age=${taysi ? REUNA_S : VAJAA_S}`)).catch(() => {}));
    } catch {
      // Ei välimuistia: vastaus silti lukijalle.
    }
  }
  return vastaa(vastaus, 200, `public, max-age=${taysi ? SELAIN_S : VAJAA_S}`);
};
