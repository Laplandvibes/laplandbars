/**
 * Etusivun aloituksen "Minne iltaa istumaan?" yhdeksän paikkakuntaa (7.12.2026): samat kuin kaupunkisivuilla (BAR_CITIES), samassa
 * järjestyksessä kuin /bars-sivun kaupunkilista (bars.ts CITY_ORDER). Nimet, sijamuodot, kuvausrivi ja kaupunkisivun tekstit tulevat
 * sivuston omista 12 kielen teksteistä (pages.json cities.<slug>), majoitushaku BAR_CITIES.stayQuery:stä.
 *
 * Sääpiste on kylän keskus: hubin paikkakuntasivujen koordinaatit (laplandvibes src/data/locality/<slug>/data.ts koord), Rukalle ja
 * Iso-Syötteelle karttaportin gazetteer (scripts/audit_map_geography.mjs: Ruka 66,1667 / 29,145, Iso-Syöte Ski 65,6243 / 27,6092).
 * Ylläs = Äkäslompolo koko verkostossa.
 */
export type KylaSlug = 'rovaniemi' | 'levi' | 'yllas' | 'saariselka' | 'ruka' | 'luosto' | 'pyha' | 'iso-syote' | 'salla';

export interface Kyla {
  slug: KylaSlug;
  /** Täsmälleen sama merkkijono kuin Bar.city (bars.ts). */
  city: string;
  lat: number;
  lng: number;
  /**
   * Kortin kuva: tämän baarin oma hyväksytty kuva (venue-images.runtime.json). Valittu katsomalla 7.12.2026 kaikkien
   * paikkakunnan kuvien kontaktiarkista: kuvassa näkyy baari tai baari-ilta, ei ruoka-annosta, julkisivua eikä maisemaa
   * (automaattinen valinta antoi Saariselälle hampurilaisen). Jos kuva poistuu rekisteristä, kortti ottaa paikkakunnan
   * ensimmäisen baarin, jolla on kuva.
   */
  kuvaBaari: string;
  /**
   * Tunteeko Workerin Trip.com-taulu (affiliate-redirect-worker TRIP_CITY) paikan. Ei ⇒ Trip.com-kielillä (fr, it, es, pt-BR,
   * nl, ja, ko, zh-CN) majoitusnappi veisi Trip.comin etusivulle, joten kortti jättää napin pois (CLAUDE.md: kumppanin
   * yleiselle etusivulle ei linkitetä). Mitattu 7.12.2026: Syöte, Iso-Syöte ja Pudasjärvi → trip.com/hotels/; Sembo ratkaisee
   * Syötteen alueeksi (polygon 360045), joten fi/sv/de/en saavat napin.
   */
  tripCom?: false;
}

export const KYLAT: readonly Kyla[] = [
  { slug: 'rovaniemi', city: 'Rovaniemi', lat: 66.5039, lng: 25.7294, kuvaBaari: 'Uitto Pub' },
  { slug: 'levi', city: 'Levi', lat: 67.8048, lng: 24.806, kuvaBaari: 'Hullu Poro Areena' },
  { slug: 'yllas', city: 'Ylläs', lat: 67.6069, lng: 24.166, kuvaBaari: 'Selvä Pyy' },
  { slug: 'saariselka', city: 'Saariselkä', lat: 68.422, lng: 27.418, kuvaBaari: 'Kaunis Jorma Saariselkä' },
  { slug: 'ruka', city: 'Ruka', lat: 66.1667, lng: 29.145, kuvaBaari: 'Ravintola Zone' },
  { slug: 'pyha', city: 'Pyhä', lat: 67.019, lng: 27.252, kuvaBaari: 'Sport Bar Pyhä' },
  { slug: 'luosto', city: 'Luosto', lat: 67.1489, lng: 26.9503, kuvaBaari: 'Nightclub Karhu' },
  { slug: 'salla', city: 'Salla', lat: 66.8339, lng: 28.6664, kuvaBaari: 'Papana Pupi' },
  { slug: 'iso-syote', city: 'Iso-Syöte', lat: 65.6243, lng: 27.6092, kuvaBaari: 'Pärjä Ski Bistro', tripCom: false },
];
