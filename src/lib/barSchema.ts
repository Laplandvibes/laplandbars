import type { Bar } from '../data/bars';
import maps from '../data/generated/venues-from-maps.json';
import googleRivit from '../data/generated/venue-ratings.json';
import { venuePhoto } from './venueImage';

/**
 * Schema.org `BarOrPub` yhdelle baarille, ItemListiin /bars- ja /city/-sivuille.
 *
 * Kaikki kentät tulevat datasta: osoite bars.ts:stä, karttalinkki
 * venue-ratings.jsonista, koordinaatti venues-from-maps.jsonista
 * (verify-venues.mjs). Jos jotain ei ole, kenttä jää pois, mitään ei
 * täydennetä arvaamalla. Sama periaate kuin laplanddiningin ItemListissä.
 *
 * Arvosanoja EI merkitä (Hero 1.1.2027). Luvut ovat Googlesta, ja Googlen
 * ohje kieltää merkitsemästä toisten sivustojen arvosanoja omiksi. Seuraus
 * voi olla käsin annettu rangaistus. barSchema.test.mjs vahtii tätä.
 */
type MapsFile = { venues: Record<string, { location?: { latitude: number; longitude: number }; address?: string }> };

const VENUES = (maps as MapsFile).venues;
const KARTAT = new Map((googleRivit as { name: string; matched: boolean; mapsUri?: string | null }[]).filter((r) => r.matched && r.mapsUri).map((r) => [r.name, r.mapsUri as string]));

export function barSchema(bar: Bar, origin = 'https://laplandbars.com') {
  const kartta = KARTAT.get(bar.name);
  const loc = VENUES[bar.name]?.location;
  // Tyhjä osoite = kohde ei julkaise omaa katuosoitetta ⇒ streetAddress jää pois.
  const [street, postal] = bar.address ? splitAddress(bar.address) : [null, null];
  // Vain kohteen oma, hyväksytty kuva — AI-kuvitusta ei ilmoiteta hakukoneelle kohteen kuvaksi.
  const photo = venuePhoto(bar.name);
  return {
    '@type': 'BarOrPub',
    name: bar.name,
    ...(bar.website ? { url: bar.website } : {}),
    ...(photo ? { image: `${origin}${photo.src}` } : {}),
    address: {
      '@type': 'PostalAddress',
      ...(street ? { streetAddress: street } : {}),
      ...(postal ? { postalCode: postal } : {}),
      addressLocality: bar.city,
      addressRegion: 'Lapland',
      addressCountry: 'FI',
    },
    ...(loc ? { geo: { '@type': 'GeoCoordinates', latitude: loc.latitude, longitude: loc.longitude } } : {}),
    ...(kartta ? { hasMap: kartta } : {}),
    // Sivu, jolla tämä kortti on — ei kohteen oma sivu.
    subjectOf: { '@type': 'WebPage', url: `${origin}/bars/` },
  };
}

export function barItemList(name: string, list: Bar[], origin = 'https://laplandbars.com') {
  return {
    '@type': 'ItemList',
    name,
    numberOfItems: list.length,
    itemListElement: list.map((b, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: barSchema(b, origin),
    })),
  };
}

/** "Teollisuustie 14 B, 96320 Rovaniemi" → ["Teollisuustie 14 B", "96320"]. */
function splitAddress(address: string): [string, string | null] {
  const m = address.match(/^(.*?),\s*(\d{5})\s+\S+.*$/);
  return m ? [m[1], m[2]] : [address, null];
}
