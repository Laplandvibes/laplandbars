// 🔴 KOPIO: laplandvibes (hubi) src/lib/locality/aurora.ts, 7.12.2026, joka on kopio appin
// laplandvibes-app-new/src/lib/auroraTonight.ts:stä. Appi, hubin paikkakuntasivut ja tämä hero eivät saa väittää samasta
// yöstä eri asiaa: muutos appiin ⇒ sama muutos hubiin ja tänne. Mukana vain etusivun heron tarvitsemat osat
// (aurinko, ovaali, tunti tunnilta -arvio, pyöristys); kalibrointi ja sen mittaus ovat appin tiedostossa.

/** FMI:n tuntiennuste appin workerin `/api/weather`-vastauksesta (vain tämän tiedoston käyttämät kentät). */
export interface WeatherHour {
  t: string;
  temp: number | null;
  cloud: number | null;
  symbol: number | null;
}

/** NOAA:n Kp-ennuste 3 tunnin lohkoina (appin workerin `/api/aurora` `kpForecast`). */
export interface KpBlock {
  /** Block start, ISO UTC. Each block covers 3 hours. */
  t: string;
  kp: number;
}

type Sky = 'dark' | 'dim' | 'day';

interface TonightHour {
  t: Date;
  sky: Sky;
  cloud: number | null;
  kp: number | null;
  /** 0–100, or null when cloud or Kp is unknown for this hour. */
  pct: number | null;
}

export interface Tonight {
  hours: TonightHour[];
  /** The best hour's chance, 0–100; null when no hour could be computed. */
  pct: number | null;
  best: TonightHour | null;
}

/** Aurinko alle −10°: tarpeeksi pimeää revontulille (appin DARK_ENOUGH_DEG). */
const DARK_ENOUGH_DEG = -10;

export function sunAltitude(now: Date, lat: number, lon: number): number {
  const rad = Math.PI / 180;
  const jd = now.getTime() / 86_400_000 + 2_440_587.5;
  const n = jd - 2_451_545.0;
  const meanLon = (280.46 + 0.985_647_4 * n) % 360;
  const meanAnom = ((357.528 + 0.985_600_3 * n) % 360) * rad;
  const ecliptic = (meanLon + 1.915 * Math.sin(meanAnom) + 0.02 * Math.sin(2 * meanAnom)) * rad;
  const obliquity = (23.439 - 0.000_000_4 * n) * rad;
  const dec = Math.asin(Math.sin(obliquity) * Math.sin(ecliptic));
  const eot = 4 * ((meanLon * rad - 0.0057183 - Math.atan2(Math.cos(obliquity) * Math.sin(ecliptic), Math.cos(ecliptic))) / rad);
  const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes() + now.getUTCSeconds() / 60;
  const solarMinutes = utcMinutes + 4 * lon + eot;
  const hourAngle = (solarMinutes / 4 - 180) * rad;
  const alt = Math.asin(Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(hourAngle));
  return alt / rad;
}

const isDarkEnough = (now: Date, lat: number, lon: number): boolean => sunAltitude(now, lat, lon) < DARK_ENOUGH_DEG;

// IGRF-14 (2025) north geomagnetic (dipole) pole.
const POLE_LAT = 80.8;
const POLE_LON = -72.8;
const RAD = Math.PI / 180;

/** Dipole geomagnetic latitude. Rovaniemi ≈ 63.6°, Kilpisjärvi ≈ 66.7°. */
export function geomagneticLat(lat: number, lon: number): number {
  const s =
    Math.sin(lat * RAD) * Math.sin(POLE_LAT * RAD) +
    Math.cos(lat * RAD) * Math.cos(POLE_LAT * RAD) * Math.cos((lon - POLE_LON) * RAD);
  return Math.asin(Math.max(-1, Math.min(1, s))) / RAD;
}

/** Equatorward edge of the auroral oval (geomagnetic latitude) for a Kp. */
const ovalEdge = (kp: number): number => 66.5 - 2.05 * kp;
const CEILING = 0.95;
const REACH_DEG = 3.2;
const WIDTH_DEG = 1.2;

/** Chance, 0–0.95, that activity reaches this geomagnetic latitude at this Kp. */
export function activityChance(kp: number, geoLat: number): number {
  const margin = geoLat - ovalEdge(kp);
  return CEILING / (1 + Math.exp(-(margin - REACH_DEG) / WIDTH_DEG));
}

/** The forecast Kp for the 3-hour block that contains `at`. */
function kpAt(blocks: readonly KpBlock[] | null | undefined, at: Date): number | null {
  if (!blocks) return null;
  const ms = at.getTime();
  for (const b of blocks) {
    const start = Date.parse(b.t);
    if (ms >= start && ms < start + 3 * 3600e3) return b.kp;
  }
  return null;
}

const SKY_FACTOR: Record<Sky, number> = { dark: 1, dim: 0.4, day: 0 };

/** The coming night, hour by hour: from now (or from dusk) to the first daylight hour after it, at most 15 hours. */
function tonightHours(hours: readonly WeatherHour[], lat: number, lon: number, now: Date): { t: Date; sky: Sky; cloud: number | null }[] {
  const i = Math.max(0, hours.findIndex((h) => new Date(h.t).getTime() + 3600e3 > now.getTime()));
  let out: { t: Date; sky: Sky; cloud: number | null }[] = [];
  let seenDark = false;
  for (const h of hours.slice(i, i + 40)) {
    const at = new Date(h.t);
    const sky: Sky = isDarkEnough(at, lat, lon) ? 'dark' : sunAltitude(at, lat, lon) < -0.833 ? 'dim' : 'day';
    if (sky !== 'day') seenDark = true;
    if (seenDark && sky === 'day') {
      // Morning twilight alone is not "tonight": a run with no dark hour is dropped and the walk goes on to the evening.
      if (out.some((x) => x.sky === 'dark')) break;
      out = [];
      seenDark = false;
      continue;
    }
    if (!seenDark && sky === 'day') continue;
    out.push({ t: at, sky, cloud: h.cloud });
    if (out.length >= 15) break;
  }
  return out;
}

export function auroraTonight(hours: readonly WeatherHour[], kpBlocks: readonly KpBlock[] | null | undefined, lat: number, lon: number, now = new Date()): Tonight {
  const geo = geomagneticLat(lat, lon);
  const night: TonightHour[] = tonightHours(hours, lat, lon, now).map((h) => {
    const kp = kpAt(kpBlocks, h.t);
    const pct =
      kp == null || h.cloud == null
        ? null
        : Math.round(activityChance(kp, geo) * (1 - Math.max(0, Math.min(100, h.cloud)) / 100) * SKY_FACTOR[h.sky] * 100);
    return { ...h, kp, pct };
  });
  let best: TonightHour | null = null;
  for (const h of night) if (h.pct != null && (!best || h.pct > (best.pct ?? -1))) best = h;
  return { hours: night, pct: best?.pct ?? null, best };
}

/** Sama pyöristys kuin appissa ja hubissa: viiden välein, alle 5 = "< 5 %". Palauttaa luvun tai '<5'. */
export function pyoristaRevontulet(pct: number): number | '<5' {
  return pct < 5 ? '<5' : Math.round(pct / 5) * 5;
}

/** FMI SmartSymbol → taivas (sama taulu kuin appin workerin skyFamily); tuntematon ⇒ null. */
const SMART_SYMBOL_FAMILY: Record<number, string> = {
  1: 'clear', 2: 'partly', 4: 'partly', 6: 'cloudy', 7: 'cloudy', 9: 'fog', 11: 'rain', 14: 'freezing', 17: 'freezing',
  21: 'rain', 24: 'rain', 27: 'rain', 31: 'rain', 32: 'rain', 33: 'rain', 34: 'rain', 35: 'rain', 36: 'rain', 37: 'rain', 38: 'rain', 39: 'rain',
  41: 'sleet', 42: 'sleet', 43: 'sleet', 44: 'sleet', 45: 'sleet', 46: 'sleet', 47: 'sleet', 48: 'sleet', 49: 'sleet',
  51: 'snow', 52: 'snow', 53: 'snow', 54: 'snow', 55: 'snow', 56: 'snow', 57: 'snow', 58: 'snow', 59: 'snow',
  71: 'thunder', 74: 'thunder', 77: 'thunder',
};
export function skyFamily(symbol: number | null | undefined): string | null {
  if (symbol == null || !Number.isInteger(symbol)) return null;
  const s = symbol > 100 ? symbol - 100 : symbol;
  return SMART_SYMBOL_FAMILY[s] ?? null;
}
