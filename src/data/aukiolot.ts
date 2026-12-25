import { LOCALE_BCP47, type Locale } from '../i18n/config';

/**
 * Aukioloajat baarien omilta sivuilta, luettu 25.12.2026 (LUETTU). Baarin aika näkyy vain, kun sille on lähde ja jakso on voimassa
 * (Hero 25.12.2026). Muilla 50 paikalla aukioloriviä ei ole: niiden sivu ei kertonut aikaa, kertoi kaksi eri aikaa tai ei auennut.
 * Viikko on järjestyksessä ma–su, null = kiinni. Kun aika muuttuu, vaihda rivi ja LUETTU yhdessä.
 */
export const LUETTU = '2026-12-25';
/** Google-arvioiden lukupäivä (src/data/generated/venue-ratings.json, fetchedAt). */
export const ARVIOT_LUETTU = '2026-09-09';

type Aika = string | null;
type Viikko = readonly [Aika, Aika, Aika, Aika, Aika, Aika, Aika];
interface Jakso { alku?: string; loppu?: string; ajat: Viikko }
export interface Aukiolo { jaksot: readonly Jakso[]; kiinni?: readonly (readonly [string, string])[]; lahde: string }

const joka = (a: Aika): Viikko => [a, a, a, a, a, a, a];
const viikko = (...a: [Aika, Aika, Aika, Aika, Aika, Aika, Aika]): Viikko => a;

export const AUKIOLOT: Record<string, Aukiolo> = {
  'Lapland Brewery': { jaksot: [{ ajat: viikko(null, '12:00-21:00', '12:00-21:00', '12:00-21:00', '12:00-21:00', '13:00-21:00', null) }], kiinni: [['2026-12-25', '2026-12-27'], ['2026-12-31', '2027-01-03'], ['2027-01-06', '2027-01-06']], lahde: 'https://lapinpanimo.fi/en/' },
  'Café & Bar 21': { jaksot: [{ ajat: viikko('08:00-22:00', '08:00-22:00', '08:00-22:00', '08:00-22:00', '08:00-23:00', '08:00-23:00', '08:00-22:00') }], lahde: 'https://www.cafebar21.fi/en/home' },
  'Bull Bar & Grill': { jaksot: [{ alku: '2026-12-01', loppu: '2027-01-06', ajat: viikko('14:00-00:00', '14:00-00:00', '14:00-00:00', '14:00-00:00', '14:00-01:00', '14:00-01:00', '14:00-00:00') }], lahde: 'https://bullbar.fi/' },
  'Ice Bar @ Arctic SnowHotel': { jaksot: [{ alku: '2026-12-15', loppu: '2027-03-31', ajat: joka('11:00-22:00') }], lahde: 'https://arcticsnowhotel.fi/en/eat-drink/ice-bar/' },
  'Bar Ihku': { jaksot: [{ ajat: joka('21:00-04:00') }], lahde: 'https://barihku.fi/levi' },
  'Pub Hölmölä': { jaksot: [{ alku: '2026-11-30', loppu: '2027-05-01', ajat: joka('12:00-02:00') }], lahde: 'https://www.hulluporo.fi/en/restaurants/pub-holmola/' },
  'Public House Sohva': { jaksot: [{ ajat: joka('12:00-02:00') }], lahde: 'https://pubsohva.fi/' },
  'Pub Old Mates': { jaksot: [{ ajat: joka('12:00-02:00') }], lahde: 'https://oldmates.fi/levi' },
  'Selvä Pyy': { jaksot: [{ ajat: joka('11:00-01:00') }], lahde: 'https://selvapyy.fi' },
  'Gastropub Giitu': { jaksot: [{ ajat: joka('11:00-00:00') }], lahde: 'https://gastropubgiitu.fi/en/home' },
  'Kauppayhtiö': { jaksot: [{ ajat: joka('12:00-22:00') }], kiinni: [['2026-12-24', '2026-12-25']], lahde: 'https://www.kauppayhtio.fi/' },
  'Rovaniemen Oluthuone': { jaksot: [{ ajat: viikko('14:00-00:00', '14:00-00:00', '14:00-02:00', '14:00-02:00', '12:00-03:00', '12:00-03:00', '14:00-00:00') }], lahde: 'https://www.rovaniemenoluthuone.fi/' },
  'Wanha Mestari Keskusta Rovaniemi': { jaksot: [{ ajat: viikko('14:00-01:00', '14:00-01:00', '14:00-01:00', '14:00-01:00', '14:00-02:00', '12:00-02:00', '14:00-00:00') }], lahde: 'https://www.wanhamestari.fi/ravintola/wanha-mestari-keskusta-rovaniemi/' },
  'Roy Club': { jaksot: [{ ajat: joka('22:00-04:30') }], lahde: 'https://www.royclub.fi/' },
  'Restaurant Tuikku': { jaksot: [{ ajat: joka('10:00-17:00') }], lahde: 'https://tuikku.fi/' },
  'Teerenpesä': { jaksot: [{ ajat: joka('13:00-02:00') }], lahde: 'https://teerenpesa.fi/en/' },
  'Ravintola Zone': { jaksot: [{ ajat: joka('08:00-04:00') }], lahde: 'https://rukapalvelu.fi/en/restaurant-zone/' },
  'Rinneravintola Piste': { jaksot: [{ ajat: joka('10:00-21:00') }], lahde: 'https://www.ravintolapiste.fi/' },
  'Restaurant Colorado Ruka': { jaksot: [{ ajat: viikko('14:00-22:00', '14:00-22:00', '14:00-22:00', '14:00-22:00', '12:00-00:00', '12:00-00:00', '12:00-22:00') }], lahde: 'https://www.ravintolacolorado.fi/en/colorado-ruka/' },
  'Rukan keilahalli': { jaksot: [{ ajat: viikko('15:00-21:00', '15:00-21:00', '15:00-21:00', '15:00-21:00', '15:00-21:00', '15:00-21:00', null) }], lahde: 'https://rukankeilahalli.fi/yhteystiedot/' },
  'Hotelli-ravintola Rukatonttu': { jaksot: [{ ajat: joka('13:00-22:00') }], lahde: 'https://rukatonttu.fi/' },
  'Restaurant Kotva': { jaksot: [{ ajat: joka('17:00-22:00') }], lahde: 'https://pikkusyote.fi/kotva' },
  'Hanki Baari Pyhä': { jaksot: [{ ajat: viikko('11:00-17:30', '11:00-17:30', '11:00-17:30', '11:00-17:30', '11:00-19:00', '11:00-17:30', '11:00-17:30') }], lahde: 'https://hankibaari.fi/in-english/' },
  'CAMP Kitchen & Bar PYHÄ': { jaksot: [{ alku: '2026-12-22', loppu: '2027-01-06', ajat: joka('12:00-22:00') }, { ajat: joka('16:00-22:00') }], lahde: 'https://www.camppyha.fi/en' },
  'Restaurant Huttuhippu': { jaksot: [{ ajat: joka('17:00-00:00') }], lahde: 'https://eatlappi.fi/fi/huttuhippu' },
  'Sport Bar Pyhä': { jaksot: [{ ajat: joka('15:00-00:00') }], lahde: 'https://www.tulikuuma.fi/restaurant/sport-bar-pyha/' },
  'Keloravintola': { jaksot: [{ ajat: joka('12:00-20:00') }], lahde: 'https://keloravintola.fi/en/home/' },
  'Restaurant Vaisko': { jaksot: [{ loppu: '2027-04-30', ajat: joka('16:00-22:00') }], lahde: 'https://eatlappi.fi/en/restaurant-vaisko' },
  'Aarnikota': { jaksot: [{ alku: '2026-12-22', loppu: '2027-03-14', ajat: joka('11:00-16:00') }], lahde: 'https://aarnikota.fi/en/' },
  'Local Pub Panimo Saariselkä': { jaksot: [{ alku: '2026-11-01', loppu: '2027-04-30', ajat: viikko('12:00-02:00', '12:00-02:00', '12:00-02:00', '12:00-02:00', '12:00-03:00', '12:00-03:00', '12:00-02:00') }], lahde: 'https://www.saariselanpanimo.com/' },
  'Kultahippu Ivalo': { jaksot: [{ alku: '2026-11-16', loppu: '2027-04-04', ajat: joka('11:00-23:00') }], lahde: 'https://hotellikultahippu.fi/ravintola-ja-yokerho/' },
  'Kaunis Jorma Saariselkä': { jaksot: [{ ajat: viikko(null, '14:00-00:00', '14:00-00:00', '14:00-00:00', '14:00-02:00', '14:00-02:00', '14:00-00:00') }], lahde: 'https://www.tulikuuma.fi/ravintolat/kaunis-jorma/' },
  'Kieppi Kitchen & Bar': { jaksot: [{ ajat: joka('09:00-23:30') }], lahde: 'https://wildernesshotels.fi/wilderness-hotel-kieppi/restaurant' },
  'Mettäbaari': { jaksot: [{ alku: '2026-11-15', loppu: '2027-04-30', ajat: joka('11:00-18:00') }], lahde: 'https://www.mettabaari.com/fi' },
  'Northern Lights Lounge': { jaksot: [{ alku: '2026-11-11', loppu: '2027-04-10', ajat: viikko(null, null, '21:00-23:30', null, null, '21:00-23:30', null) }], lahde: 'https://www.kaunispaanhuippu.fi/northern-lights-lounge/' },
  'Bistro & Café Kuukkeli': { jaksot: [{ alku: '2026-11-23', ajat: joka('08:00-22:00') }], lahde: 'https://majoituskuukkeli.fi/en/kuukkeli-shopping-center/bistro-cafe-kuukkeli/' },
};

/** Jääbaarien kausi, aika, lippu ja lämpötila paikkojen omilta sivuilta 25.12.2026. */
export interface JaabaarinTiedot { alku: string; loppu: string; aika?: string; lippu?: number; lapsi?: number; asteet?: number; lahde: string }
export const JAABAARIT: Record<string, JaabaarinTiedot> = {
  'SnowVillage IceBar': { alku: '2026-12-25', loppu: '2027-04-04', aika: '10:00-22:00', asteet: -5, lahde: 'https://www.snowvillage.fi/' },
  'Arctic SnowHotel IceBar': { alku: '2026-12-15', loppu: '2027-03-31', aika: '11:00-22:00', lippu: 35, lapsi: 17, asteet: -5, lahde: 'https://arcticsnowhotel.fi/vieraile/' },
  'Snowman World Ice Bar': { alku: '2026-12-06', loppu: '2027-03-17', lippu: 35, lahde: 'https://snowmanworld.fi/' },
};

/* ── Näyttö lukijan kielellä ── */
const PISTE: readonly Locale[] = ['fi', 'sv', 'nl'];
const NB = String.fromCharCode(0xa0);
const paiva = (iso: string) => new Date(`${iso}T12:00:00Z`);

/** Tämän päivän päivämäärä Suomessa, muodossa 2026-12-25. */
export const tanaan = (nyt = new Date()): string =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Helsinki', year: 'numeric', month: '2-digit', day: '2-digit' }).format(nyt);

/** "14:00-01:00" → 14.00–1.00 suomeksi, 14.00–01.00 ruotsiksi ja hollanniksi, muuten 14:00–01:00. Keskiyö on 24:00, englanniksi 00:00. */
export function kellovali(aika: string, locale: Locale): string {
  return aika.replace(/-00:00$/, locale === 'en' ? '-00:00' : '-24:00').split('-').map((k) => {
    const t = locale === 'fi' ? k.replace(/^0(?=\d)/, '') : k;
    return PISTE.includes(locale) ? t.replace(':', '.') : t;
  }).join('–');
}

/** Päivä lyhyesti ilman vuotta (6.1., 6 Jan) tai pitkänä vuoden kanssa. Päivä ei katkea riville. */
export const lyhytPaiva = (iso: string, locale: Locale): string =>
  new Intl.DateTimeFormat(LOCALE_BCP47[locale], { day: 'numeric', month: locale === 'fi' || locale === 'de' ? 'numeric' : 'short', timeZone: 'UTC' }).format(paiva(iso)).replace(/ /g, NB);
/** 25.–27.12. suomeksi, 25–27 Dec englanniksi. */
const lyhytVali = (alku: string, loppu: string, locale: Locale): string =>
  new Intl.DateTimeFormat(LOCALE_BCP47[locale], { day: 'numeric', month: locale === 'fi' || locale === 'de' ? 'numeric' : 'short', timeZone: 'UTC' }).formatRange(paiva(alku), paiva(loppu)).replace(/ /g, NB);
export const pitkaPaiva = (iso: string, locale: Locale): string =>
  new Intl.DateTimeFormat(LOCALE_BCP47[locale], { dateStyle: 'long', timeZone: 'UTC' }).format(paiva(iso)).replace(/ /g, NB);
export const paivavali = (alku: string, loppu: string, locale: Locale): string =>
  new Intl.DateTimeFormat(LOCALE_BCP47[locale], { day: 'numeric', month: locale === 'fi' || locale === 'de' ? 'numeric' : 'short', year: 'numeric', timeZone: 'UTC' }).formatRange(paiva(alku), paiva(loppu));

export const hinta = (eur: number, locale: Locale): string =>
  ['en', 'ja', 'ko', 'zh-CN'].includes(locale) ? `€${eur}` : ['nl', 'pt-BR'].includes(locale) ? `€${NB}${eur}` : `${eur}${NB}€`;

const viikonpaiva = (i: number, locale: Locale) => // 4.1.2027 on maanantai
  new Intl.DateTimeFormat(LOCALE_BCP47[locale], { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2027, 0, 4 + i))).replace(/\.$/, '');

export interface Aukiolorivi { paivat: string | null; aika: string | null }
export interface Aukiolotieto { rivit: Aukiolorivi[]; asti?: string; kiinni?: string }

/**
 * Baarin aukiolo tänään voimassa olevan jakson mukaan: jokainen ajanjakso omana rivinään (SAANNOT 114). `paivat: null` = joka päivä,
 * `aika: null` = kiinni. Palauttaa null, kun lähdettä tai voimassa olevaa jaksoa ei ole.
 */
export function aukiolo(nimi: string, locale: Locale, pvm = tanaan()): Aukiolotieto | null {
  const a = AUKIOLOT[nimi];
  const j = a?.jaksot.find((x) => (!x.alku || x.alku <= pvm) && (!x.loppu || pvm <= x.loppu));
  if (!a || !j) return null;
  const rivit: Aukiolorivi[] = [];
  for (let i = 0; i < 7;) {
    let k = i;
    while (k < 6 && j.ajat[k + 1] === j.ajat[i]) k += 1;
    rivit.push({
      paivat: i === 0 && k === 6 ? null : i === k ? viikonpaiva(i, locale) : `${viikonpaiva(i, locale)}–${viikonpaiva(k, locale)}`,
      aika: j.ajat[i] ? kellovali(j.ajat[i]!, locale) : null,
    });
    i = k + 1;
  }
  const raja = new Date(paiva(pvm).getTime() + 21 * 86_400_000).toISOString().slice(0, 10);
  const kiinni = a.kiinni?.filter(([b, c]) => c >= pvm && b <= raja).map(([b, c]) => (b === c ? lyhytPaiva(b, locale) : lyhytVali(b, c, locale)));
  return { rivit, asti: j.loppu && j.loppu <= raja ? lyhytPaiva(j.loppu, locale) : undefined, kiinni: kiinni?.length ? kiinni.join(locale === 'ja' || locale === 'zh-CN' ? '、' : ', ') : undefined };
}
