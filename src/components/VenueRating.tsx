import type { Locale as Lang } from '../i18n/config';
import ratings from '../data/generated/venue-ratings.json';

/**
 * Googlen arviot paikkakortille. Data tulee tiedostosta src/data/generated/venue-ratings.json (Places API, lukupäivä rivin fetchedAt), ei käsin.
 * Paikat, jotka ovat myös laplanddiningissa, luetaan sen viikkotiedoista (/api/ravintolat-nyt), jotta samalla paikalla on sama luku (Hero 31.12.2026).
 * Baari, jota haku ei löytänyt varmasti, jää ilman tähtiä: väärä arvio olisi keksitty väite nimetystä yrityksestä.
 */
type Row = {
  name: string;
  citySlug?: string;
  matched: boolean;
  rating?: number;
  reviewCount?: number;
  mapsUri?: string | null;
  businessStatus?: string | null;
  fetchedAt?: string;
};

const ROWS = ratings as Row[];

/** Lang → BCP-47, jotta luvut muotoutuvat lukijan tavalla (2 394 / 2.394 / 2,394). */
const TAG: Record<Lang, string> = {
  en: 'en-GB', fi: 'fi-FI', de: 'de-DE', ja: 'ja-JP', es: 'es-ES', 'pt-BR': 'pt-BR',
  'zh-CN': 'zh-CN', ko: 'ko-KR', fr: 'fr-FR', it: 'it-IT', nl: 'nl-NL', sv: 'sv-SE',
};

/** Milloin arviot on luettu: yksi päivä tai väli, jos paikat on luettu eri päivinä. */
export function arviotLuettu(lang: Lang): string {
  const paivat = ROWS.flatMap((r) => r.matched && r.fetchedAt ? [r.fetchedAt] : []).sort();
  const paiva = (s: string) => new Date(`${s}T12:00:00Z`);
  return new Intl.DateTimeFormat(TAG[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .formatRange(paiva(paivat[0]), paiva(paivat[paivat.length - 1]));
}

/** Kirjoitettu kunkin kielen omasta rakenteesta, ei suomen käännöksenä. */
const LABEL: Record<Lang, (r: string, n: string) => string> = {
  en: (r, n) => `${r} stars from ${n} Google reviews`,
  fi: (r, n) => `${r} tähteä ${n} Google-arvostelusta`,
  de: (r, n) => `${r} Sterne aus ${n} Google-Bewertungen`,
  ja: (r, n) => `Googleクチコミ${n}件、評価${r}`,
  es: (r, n) => `${r} estrellas de ${n} reseñas de Google`,
  'pt-BR': (r, n) => `${r} estrelas de ${n} avaliações do Google`,
  'zh-CN': (r, n) => `Google 评分 ${r}，共 ${n} 条评价`,
  ko: (r, n) => `구글 리뷰 ${n}개, 평점 ${r}`,
  fr: (r, n) => `${r} étoiles sur ${n} avis Google`,
  it: (r, n) => `${r} stelle su ${n} recensioni Google`,
  nl: (r, n) => `${r} sterren uit ${n} Google-reviews`,
  sv: (r, n) => `${r} stjärnor från ${n} Google-recensioner`,
};

/** Kortissa näkyvä määrä ja lähde. */
const MAARA: Record<Lang, (n: string) => string> = {
  en: (n) => `${n} reviews on Google`,
  fi: (n) => `${n} arvostelua Googlessa`,
  de: (n) => `${n} Google-Bewertungen`,
  ja: (n) => `Googleのクチコミ${n}件`,
  es: (n) => `${n} reseñas en Google`,
  'pt-BR': (n) => `${n} avaliações no Google`,
  'zh-CN': (n) => `${n} 条 Google 评价`,
  ko: (n) => `Google 리뷰 ${n}개`,
  fr: (n) => `${n} avis sur Google`,
  it: (n) => `${n} recensioni su Google`,
  nl: (n) => `${n} Google-reviews`,
  sv: (n) => `${n} Google-recensioner`,
};

export function findRating(name: string, citySlug?: string) {
  const row = ROWS.find(
    (r) => r.name === name && (!citySlug || !r.citySlug || r.citySlug === citySlug)
  );
  return row?.matched && typeof row.rating === 'number' ? row : null;
}

/** Arvio ja määrä lukijan kielen numeroin sekä koko lause ruudunlukijalle. */
export function arvioTeksti(row: Row, lang: Lang) {
  const tag = TAG[lang];
  const arvio = row.rating!.toLocaleString(tag, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const maara = (row.reviewCount ?? 0).toLocaleString(tag);
  return { arvio, maara: MAARA[lang](maara), teksti: LABEL[lang](arvio, maara) };
}
