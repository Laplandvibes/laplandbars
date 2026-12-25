import registry from '../data/generated/venue-images.runtime.json';
import { barSlug } from '../data/bars';

/**
 * Baarin oma kuva korttiin tai ei mitään. Lähde on src/data/generated/venue-images.runtime.json, jonka scripts/fetch-venue-images.mjs
 * tekee baarien omilta sivuilta. Mukana ovat vain käsin katsotut ja hyväksytyt kuvat. Kortti ilman kuvaa on tekstikortti: vierasta kuvaa
 * tai kuvitusta ei laiteta nimetyn baarin kohdalle (Vesa 11.9.2026). Tekijä näkyy sivun lopussa (KuvienTekijat.tsx).
 */
type Row = { src?: string; credit?: string; sourceUrl?: string; width?: number; height?: number };
const REG = registry as Record<string, Row>;

export interface VenuePhoto {
  src: string;
  /** Lähdesivuston domain ilman www:tä, esim. "selvapyy.fi", tai "LaplandVibes" omalle kuvalle. */
  credit: string;
  /** Tyhjä LV:n omalle kuvalle. */
  sourceUrl: string;
  width: number;
  height: number;
}

export function venuePhoto(name: string): VenuePhoto | null {
  const r = REG[barSlug(name)];
  // sourceUrl ei ole pakollinen: LV:n omalla kuvalla (credit "LaplandVibes") lähdesivua ei ole.
  if (!r || !r.src || !r.credit || !r.width || !r.height) return null;
  return { src: r.src, credit: r.credit, sourceUrl: r.sourceUrl ?? '', width: r.width, height: r.height };
}
