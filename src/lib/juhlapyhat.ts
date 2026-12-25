/**
 * Suomen juhlapyhät ja aatot, jolloin baarien tavallinen viikkoaika ei pidä: aukioloajat on luettu tavallisilta viikoilta, joten näinä
 * päivinä kortissa lukee "Juhlapyhä, tarkista aukiolo" (Hero 25.12.2026). Päivät: 24.–26.12., 31.12., 1.1., 6.1., pitkäperjantai,
 * pääsiäissunnuntai ja -maanantai, vapunaatto ja vappu, juhannusaatto ja juhannuspäivä, 6.12.
 */
const KIINTEAT = new Set(['01-01', '01-06', '04-30', '05-01', '12-06', '12-24', '12-25', '12-26', '12-31']);
const PAIVA = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Pääsiäissunnuntai gregoriaanisessa kalenterissa (Meeus/Jones/Butcher). */
function paasiainen(v: number): number {
  const a = v % 19, b = Math.floor(v / 100), c = v % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const kk = Math.floor((h + l - 7 * m + 114) / 31), pv = ((h + l - 7 * m + 114) % 31) + 1;
  return Date.UTC(v, kk - 1, pv);
}

/** Juhannuspäivä on lauantai 20.–26.6., aatto sen perjantai. */
function juhannus(v: number): number {
  const eka = Date.UTC(v, 5, 20);
  return eka + ((6 - new Date(eka).getUTCDay() + 7) % 7) * PAIVA;
}

/** Onko päivä (2026-12-25) juhlapyhä tai aatto. */
export function onJuhlapyha(pvm: string): boolean {
  if (KIINTEAT.has(pvm.slice(5))) return true;
  const v = Number(pvm.slice(0, 4));
  const p = paasiainen(v), j = juhannus(v);
  return [p - 2 * PAIVA, p, p + PAIVA, j - PAIVA, j].some((ms) => iso(ms) === pvm);
}
