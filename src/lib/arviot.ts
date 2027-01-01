import { useEffect, useSyncExternalStore } from 'react';
import tiedosto from '../data/generated/venue-ratings.json';

/**
 * Googlen arvosanat yhdestä paikasta koko sivustolle: kortit ja lukupäivä lukevat samat rivit, joten luvut eivät voi erota toisistaan.
 * Hakukoneen tietoihin arvosanoja ei merkitä (ks. barSchema.ts).
 *
 * Ensin näkyy tiedoston luku, jonka scripts/paivita-arviot.mjs päivittää jokaisessa rakennuksessa sovelluksen viikkotiedoista. Kun sivu on auki,
 * /api/arviot-nyt antaa saman lähteen uusimman version. Luku vaihtuu vain, jos viikkotieto on uudistunut rakennuksen jälkeen.
 */
export interface ArvioRivi {
  name: string;
  citySlug?: string;
  matched: boolean;
  placeId?: string;
  rating?: number;
  reviewCount?: number;
  mapsUri?: string | null;
  fetchedAt?: string;
}
interface Viikkotieto { generatedAt: string; places: Record<string, { r: number; rc: number }> }

let rivit = tiedosto as ArvioRivi[];
let haku: Promise<void> | null = null;
const kuulijat = new Set<() => void>();

/** Viikkotiedon luvut rivien päälle. Rivi, jonka luku on luettu viikkotiedon jälkeen, pysyy. */
function yhdista(vanhat: ArvioRivi[], v: Viikkotieto): ArvioRivi[] {
  const paiva = v.generatedAt.slice(0, 10);
  let muuttui = false;
  const uudet = vanhat.map((r) => {
    const u = r.matched && r.placeId ? v.places[r.placeId] : undefined;
    if (!u || (r.fetchedAt ?? '') >= paiva) return r;
    muuttui = true;
    return { ...r, rating: u.r, reviewCount: u.rc, fetchedAt: paiva };
  });
  return muuttui ? uudet : vanhat;
}

function hae(): void {
  haku ??= fetch('/api/arviot-nyt', { headers: { accept: 'application/json' } })
    .then((r) => (r.ok ? (r.json() as Promise<Viikkotieto>) : null))
    .catch(() => null)
    .then((v) => {
      if (!v?.places || typeof v.generatedAt !== 'string') return;
      const uudet = yhdista(rivit, v);
      if (uudet === rivit) return;
      rivit = uudet;
      kuulijat.forEach((f) => f());
    });
}

const kuuntele = (f: () => void) => { kuulijat.add(f); return () => { kuulijat.delete(f); }; };

export function useArviot(): ArvioRivi[] {
  useEffect(hae, []);
  return useSyncExternalStore(kuuntele, () => rivit, () => rivit);
}
