import { Beer, Hotel, ExternalLink, Compass, UtensilsCrossed, Flame, ArrowUpRight, Map, Ticket } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BARS } from '../data/images';
import PageSeo, { pillarBreadcrumb, articleSchema } from '../components/PageSeo';
import AffiliateCTA from '../components/AffiliateCTA';
import GygSearchCta, { gygSearchLink } from '../components/GygSearchCta';
import type { Locale } from '../i18n/config';
import AffiliateDisclosure from '../components/AffiliateDisclosure';
import PageBreadcrumb from '../components/PageBreadcrumb';
import VenuePhoto from '../components/VenuePhoto';
import { useLocale } from '../i18n/useLocale';
import ImageMark, { photoAlt } from '../components/PhotoCredit';
import { bars } from '../data/bars';
import { findRating } from '../components/VenueRating';
import { withReferral } from '../lib/withReferral';

type Brewery = { name: string; location: string; description: string };
type RealBeer = { name: string; brewery: string; abv: string; desc: string };

// Real, verified beers per brewery (Untappd + brewery sites, checked
// 2026-07-24). The old list ("Arctic Lager", "Spruce Tip Pale Ale", …) was
// invented, and "Lapon Panimo" was a garbled duplicate of Lapin Panimo.
const breweryBeers: Record<string, string[]> = {
  'Lapland Brewery': ['Hippu Lapland Golden Pilsner', 'Saana Lapland Pale Ale', 'Aihki Lapland Dark Lager', 'Saariselkä Pilsner'],
  // tornionpanimo.fi/tuotteet 11.9.2026 — 'Laavu Smoky ESB' ei ole listalla, poistettu
  'Tornion Panimo': ['Lapland Original Lager', 'Arctic Pale Ale', 'Arctic Hoppy Porter', 'Routa Imperial Stout Bourbon Oaked'],
};

const featuredFlags: Record<string, boolean> = {
  'Lapland Brewery': true,
  'Tornion Panimo': true,
};

// Map the page language → GetYourGuide widget locale code, so the embedded tour
// cards render in the visitor's language. Without this the GYG SDK geo-defaults
// to Finnish (the partner's home market), regardless of the page language.
const GYG_LOCALE: Record<string, string> = {
  en: 'en-US', fi: 'fi-FI', de: 'de-DE', ja: 'ja-JP', es: 'es-ES',
  'pt-BR': 'pt-BR', 'zh-CN': 'zh-CN', ko: 'ko-KR', fr: 'fr-FR', it: 'it-IT', nl: 'nl-NL',
  sv: 'sv-SE',
};

// Shown when the embed is blocked (ad-block / tracking protection) so the box
// reads as an enticing panel instead of empty. The GygSearchCta below is the CTA.
const GYG_FALLBACK_LEAD: Record<string, string> = {
  en: 'Lappish food, tasting and brewery-adjacent experiences. Live prices and instant confirmation.',
  fi: 'Lappilaista ruokaa, maisteluja ja panimoretkiä. Live-hinnat ja välitön vahvistus.',
  de: 'Lappländisches Essen, Verkostungen und brauereinahe Erlebnisse. Live-Preise und sofortige Bestätigung.',
  ja: 'ラップランドの食、テイスティング、醸造関連の体験。リアルタイムの料金と即時確認。',
  es: 'Comida de Laponia, catas y experiencias cerca de cervecerías: precios en tiempo real y confirmación inmediata.',
  'pt-BR': 'Comida lapônia, degustações e experiências ligadas a cervejarias. Preços em tempo real e confirmação imediata.',
  'zh-CN': '拉普兰美食、品鉴及酒厂相关体验：实时价格、即时确认。',
  ko: '라플란드 음식, 시음, 양조장 관련 체험. 실시간 가격과 즉시 확정.',
  fr: 'Cuisine de Laponie, dégustations et expériences autour des brasseries. Prix en temps réel et confirmation immédiate.',
  it: 'Cucina della Lapponia, degustazioni ed esperienze legate ai birrifici. Prezzi in tempo reale e conferma immediata.',
  nl: 'Laplandse gerechten, proeverijen en brouwerij-ervaringen. Actuele prijzen en directe bevestiging.',
  sv: 'Lappländsk mat, provsmakningar och bryggerinära upplevelser. Aktuella priser och direkt bekräftelse.',
};

// Bookable-experience cards shown when the GYG embed is blocked (ad-block /
// tracking protection) — a working affiliate booking path per card instead of
// a lone icon + one sentence. Links use GYG search (never 404s a stale slug).
const GYG_FALLBACK_CARDS: Array<{
  icon: typeof Beer;
  q: string;
  sid: string;
  title: Record<string, string>;
  desc: Record<string, string>;
}> = [
  {
    icon: UtensilsCrossed,
    q: 'Lappish dinner Rovaniemi',
    sid: 'craftbeer_card_dinner',
    title: {
      en: 'Lappish dinner experiences', fi: 'Lappilaiset illalliset',
      de: 'Lappländische Dinner-Erlebnisse', ja: 'ラップランドのディナー体験',
      es: 'Cenas típicas de Laponia', 'pt-BR': 'Jantares típicos da Lapônia', 'zh-CN': '拉普兰晚餐体验',
      ko: '라플란드 디너 체험', fr: 'Dîners typiques de Laponie', it: 'Cene tipiche della Lapponia', nl: 'Laplandse diners',
      sv: 'Lappländska middagsupplevelser',
    },
    desc: {
      en: 'Reindeer, arctic char and open-fire salmon at a log table.',
      fi: 'Poroa, nieriää ja loimulohta kelopöydässä.',
      de: 'Rentier, Saibling und Flammlachs am Blockhaustisch.',
      ja: 'トナカイ、イワナ、炙りサーモンをログテーブルで。',
      es: 'Reno, trucha ártica y salmón a la llama en mesa de madera.',
      'pt-BR': 'Rena, truta ártica e salmão na chama em mesa rústica.',
      'zh-CN': '驯鹿肉、北极红点鲑、明火烤三文鱼。',
      ko: '순록, 북극 곤들매기, 장작불 연어.',
      fr: 'Renne, omble chevalier et saumon au feu de bois.',
      it: 'Renna, salmerino artico e salmone alla fiamma.',
      nl: 'Rendier, riddervis en zalm van het open vuur aan een blokhuttafel.',
      sv: 'Ren, röding och flamlax vid ett timmerbord.',
    },
  },
  {
    icon: Beer,
    q: 'Rovaniemi food tasting tour',
    sid: 'craftbeer_card_tasting',
    title: {
      en: 'Food & tasting tours', fi: 'Ruoka- ja maistelukierrokset',
      de: 'Ess- und Verkostungstouren', ja: 'フード＆テイスティングツアー',
      es: 'Tours gastronómicos y catas', 'pt-BR': 'Tours gastronômicos e degustações',
      'zh-CN': '美食品鉴之旅', ko: '푸드 & 시음 투어',
      fr: 'Visites gourmandes et dégustations', it: 'Tour gastronomici e degustazioni',
      nl: 'Culinaire tours & proeverijen', sv: 'Mat- och provsmakningsturer',
    },
    desc: {
      en: 'A local guide, small groups, glass in hand.',
      fi: 'Paikallisopas, pienet ryhmät, lasi kädessä.',
      de: 'Lokaler Guide, kleine Gruppen, Glas in der Hand.',
      ja: '地元ガイドと小グループで、グラス片手に。',
      es: 'Guía local, grupos pequeños, copa en mano.',
      'pt-BR': 'Guia local, grupos pequenos, copo na mão.',
      'zh-CN': '本地向导、小团出行、举杯同行。',
      ko: '현지 가이드, 소규모 그룹, 손에는 잔.',
      fr: 'Guide local, petits groupes, verre à la main.',
      it: 'Guida locale, piccoli gruppi, bicchiere in mano.',
      nl: 'Lokale gids, kleine groepen, glas in de hand.',
      sv: 'En lokal guide, små grupper, glas i hand.',
    },
  },
  {
    icon: Flame,
    q: 'Rovaniemi sauna evening',
    sid: 'craftbeer_card_sauna',
    title: {
      en: 'Sauna & drinks evenings', fi: 'Sauna- ja juomaillat',
      de: 'Sauna- & Drinks-Abende', ja: 'サウナ＆ドリンクの夜',
      es: 'Noches de sauna y copas', 'pt-BR': 'Noites de sauna e drinques',
      'zh-CN': '桑拿与美酒之夜', ko: '사우나 & 드링크의 밤',
      fr: 'Soirées sauna & boissons', it: 'Serate sauna e drink',
      nl: 'Sauna- & drankavonden', sv: 'Bastu- och drinkkvällar',
    },
    desc: {
      en: 'Steam, a dip in the ice hole and warm food. Stay sober for the ice hole.',
      fi: 'Löylyä, avanto ja lämmintä syötävää. Mene avantoon selvin päin.',
      sv: 'Bastuånga, isvak och varm mat. Var nykter när du går i isvaken.',
      de: 'Aufguss, Eisloch und warmes Essen. Gehen Sie nur nüchtern ins Eisloch.',
      es: 'Vapor, un agujero en el hielo y comida caliente. Entre en el agua helada solo si no ha bebido.',
      fr: 'De la vapeur, un trou dans la glace et un repas chaud. N’allez dans l’eau glacée que si vous n’avez pas bu.',
      it: 'Vapore, buca nel ghiaccio e un pasto caldo. Entri nell’acqua gelata solo se non ha bevuto.',
      nl: 'Stoom, een wak en warm eten. Ga alleen nuchter het wak in.',
      'pt-BR': 'Vapor, um buraco no gelo e comida quente. Só entre na água gelada se não tiver bebido.',
      ja: 'ロウリュ、氷の穴での水浴び、温かい食事。氷の穴には必ずお酒を飲まずに入ってください。',
      ko: '뜨거운 증기, 얼음 구멍 입수, 따뜻한 음식. 얼음 구멍에는 반드시 술을 마시지 않은 상태로 들어가세요.',
      'zh-CN': '蒸汽、冰洞和热食。下冰洞之前绝对不要喝酒。',
    },
  },
];

/**
 * Panimokortin linkit. Vesa 18.10.2026: *"jokainen kohta pitää olla syy miksi asiakas klikkaisi"* —
 * kortissa oli kuva ja teksti mutta ei yhtään linkkiä panimoon. Lapland Brewery on bars.ts:ssä
 * (verkkosivu, panimokierroksen varaus, karttalinkki arviorivistä); Tornion Panimoa ei ole, joten sen
 * verkkosivu tulee kuvarekisteristä (tornionpanimo.fi) ja kartta on Googlen hakulinkki nimellä.
 */
const BREWERY_EXTRA: Record<string, { website?: string; map?: string }> = {
  'Tornion Panimo': {
    website: 'https://tornionpanimo.fi/',
    map: 'https://www.google.com/maps/search/?api=1&query=Tornion%20Panimo%2C%20Tornio',
  },
};

export default function CraftBeer() {
  const { t, i18n } = useTranslation('pages');
  const { locale } = useLocale();
  const lang = i18n.language;
  const breweries = (t('craftBeer.breweries', { returnObjects: true }) as Brewery[]) || [];
  const realBeers = (t('craftBeer.realBeers.items', { returnObjects: true }) as RealBeer[]) || [];
  const gygRef = useRef<HTMLDivElement>(null);
  const [gygBlocked, setGygBlocked] = useState(false);

  // If no iframe has mounted shortly after render, the GYG embed is blocked —
  // swap the empty box for a designed panel (the GygSearchCta below is the CTA).
  useEffect(() => {
    // Poll until the iframe mounts (slow loads mount well after 2.5 s) — a
    // one-shot check left the fallback stuck on (Vesa 2026-07-12).
    setGygBlocked(false);
    let cancelled = false;
    let waited = 0;
    const FIRST_CHECK = 2500;
    const STEP = 1000;
    const MAX_WAIT = 12000;
    const tick = (delay: number): ReturnType<typeof setTimeout> =>
      setTimeout(() => {
        if (cancelled) return;
        waited += delay;
        if (gygRef.current?.querySelector('iframe')) {
          setGygBlocked(false);
          return;
        }
        setGygBlocked(true);
        if (waited < MAX_WAIT) tick(STEP);
      }, delay);
    const timer = tick(FIRST_CHECK);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [lang]);
  return (
    <>
      <PageSeo
        titleKey="craftBeer.title"
        descriptionKey="craftBeer.description"
        path="/craft-beer"
        jsonLd={[
          pillarBreadcrumb('Craft Beer', '/craft-beer'),
          articleSchema(
            'Craft Beer in Finnish Lapland',
            'Local breweries and where to find them on tap.',
            '/craft-beer'
          ),
        ]}
      />
      {/* Hero */}
      <section className="relative min-h-[55vh] flex items-center justify-center overflow-hidden">
        <img
          src={BARS.craftBeerGlasses}
          alt={photoAlt(BARS.craftBeerGlasses, 'Craft beer in Lapland', locale)}
          className="absolute inset-0 w-full h-full object-cover"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
        {/* 18.10.2026: tummennus soikiona tekstin takana, reunat kirkkaiksi (sama kuin /ice-bars ja
            /apres-ski). Tasainen 0,56–0,88-peite teki kuvasta sameaa ja tummaa. */}
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(ellipse 80% 76% at 50% 54%, rgba(15,23,42,0.78) 0%, rgba(15,23,42,0.6) 55%, rgba(15,23,42,0.26) 100%), linear-gradient(to top, rgba(15,23,42,0.9) 0%, rgba(15,23,42,0) 28%)' }} />
        {/* Puhelimella ingressi täyttää koko leveyden: lisäpeite (heroteksti-portti 375 px 18.10.2026: 2,4–3,5:1 ilman). */}
        <div className="absolute inset-0 bg-night/25 sm:hidden pointer-events-none" aria-hidden="true" />
        {/* 4.10.2026: valokuva (lumi, jää, valo) on kirkkaampi kuin entinen tekoälykuva: heroteksti-portti
            mittasi ingressin 2,0–3,2:1. Keskikaista 0,42 → 0,68 (valkoinen teksti ≥ 4,5:1 valkoisenkin kohdan päällä). */}
        <ImageMark src={BARS.craftBeerGlasses} />
        <div className="relative z-10 max-w-4xl mx-auto text-center px-4 sm:px-6">
          <h1 className="font-heading text-5xl sm:text-6xl md:text-7xl text-white tracking-wide mb-5 drop-shadow-[0_2px_16px_rgba(0,0,0,0.9)]">
            {t('craftBeer.hero.title')}
          </h1>
          <p className="text-white/80 text-lg max-w-2xl mx-auto max-lg:w-fit max-lg:text-left leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] rounded-3xl bg-[rgba(15,23,42,0.4)] shadow-[0_0_36px_20px_rgba(15,23,42,0.4)]">
            {t('craftBeer.hero.sub')}
          </p>
        </div>
      </section>
      <PageBreadcrumb />

      {/* Brewery listings */}
      <section className="bar-depth py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {breweries.map((brewery) => {
              const featured = featuredFlags[brewery.name] ?? false;
              const beers = breweryBeers[brewery.name] ?? [];
              return (
                <article
                  key={brewery.name}
                  className={`bar-card bar-card-hover group overflow-hidden flex flex-col h-full${featured ? ' bar-card-featured' : ''}`}
                >
                  {/* Panimon OMA kuva: Lapin Panimon panimopubi ja Tornion
                      Panimon oma tuotekuva. Tassa oli AI-kuva, jonka tynnyreissa
                      luki keksitty "LAPON PANIMO" (kuvien tekstiauditti 17.8.).
                      18.10.2026: kuva reunasta reunaan 4:3 kuten baarikorteissa. */}
                  <VenuePhoto
                    name={brewery.name}
                    fallback={BARS.craftBeerTaps}
                    alt={brewery.name}
                    locale={locale}
                    className="aspect-[4/3] shrink-0"
                    hoverZoom
                  />
                  <div className="p-6 sm:p-7 flex flex-col flex-1">
                    {featured && (
                      <div className="flex items-center gap-2 text-amber text-xs font-semibold uppercase tracking-[0.16em] mb-3">
                        <Beer size={13} />
                        {t('craftBeer.featuredKicker')}
                      </div>
                    )}
                    <h3 className="font-heading text-2xl text-white tracking-wide leading-[1.15] mb-1">{brewery.name}</h3>
                    <p className="text-xs text-amber font-semibold uppercase tracking-[0.16em] mb-4">{brewery.location}</p>
                    <p className="text-[15px] text-white/85 leading-relaxed mb-5">{brewery.description}</p>
                    <div className="mb-5">
                      <p className="text-xs text-white/70 font-semibold uppercase tracking-wider mb-2">{t('craftBeer.knownBeers')}</p>
                      <div className="flex flex-wrap gap-2">
                        {beers.map((beer) => (
                          <span key={beer} className="text-xs bg-amber/10 text-amber/90 border border-amber/15 px-2.5 py-1 rounded-full">
                            {beer}
                          </span>
                        ))}
                      </div>
                    </div>
                    {(() => {
                      const bar = bars.find((x) => x.name === brewery.name);
                      const extra = BREWERY_EXTRA[brewery.name] ?? {};
                      const website = bar?.website ?? extra.website;
                      const map = findRating(brewery.name)?.mapsUri ?? extra.map;
                      const tourUrl = bar?.tour?.directBookingUrl;
                      return (
                        <div className="mt-auto pt-4 border-t border-white/10 flex flex-wrap items-center gap-x-5 -mb-2">
                          {website && (
                            <a
                              href={withReferral(website, 'bars_craft_beer')}
                              target="_blank"
                              rel="nofollow noopener"
                              className="lv-tap inline-flex items-center gap-1 py-2.5 text-[13px] font-semibold uppercase tracking-wider text-white/80 hover:text-white no-underline transition-colors"
                            >
                              {t('bars.venueWebsite')} <ExternalLink size={11} />
                            </a>
                          )}
                          {map && (
                            <a
                              href={map}
                              target="_blank"
                              rel="nofollow noopener"
                              className="lv-tap inline-flex items-center gap-1 py-2.5 text-[13px] font-semibold uppercase tracking-wider text-white/80 hover:text-white no-underline transition-colors"
                            >
                              <Map size={11} /> {t('bars.venueMap')}
                            </a>
                          )}
                          {tourUrl && (
                            <a
                              href={withReferral(tourUrl, 'bars_craft_beer_tour')}
                              target="_blank"
                              rel="nofollow noopener"
                              className="ml-auto inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-[36px] my-1 bg-amber hover:bg-amber/90 text-night px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shadow-md shadow-black/30 no-underline"
                            >
                              <Ticket size={12} />
                              {t(`bars.venues.${brewery.name}.tour.directLabel`, { defaultValue: bar?.tour?.directBookingLabel ?? t('bars.bookDirect') })}
                            </a>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Oluet, joita täällä oikeasti pannaan.
          Vesa 11.9.2026: "onko nämä faktatarkistettu?" — eivät olleet. Vanha
          "Arctic Beer Styles" -ruudukko (kuusenkerkkä-ale, marjavehnä, ruis-saison,
          keskiyön aurinko -IPA) oli keksitty tyyppilista, jota kumpikaan panimo ei
          pane. Nyt kuusi olutta, jotka ovat panimoiden omilla tuotelistoilla
          (lapinpanimo.fi maistelupakkaus + Untappd-lista, tornionpanimo.fi/tuotteet). */}
      <section className="py-16 bg-night/95 aurora-glow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-heading text-4xl text-white tracking-wide mb-4">
              {t('craftBeer.realBeers.title')}
            </h2>
            <p className="text-white/75 max-w-2xl mx-auto max-lg:w-fit max-lg:text-left">
              {t('craftBeer.realBeers.sub')}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {realBeers.map((b) => (
              <div key={b.name} className="bar-card bar-card-hover p-6 sm:p-7 h-full flex flex-col">
                  <div className="flex items-start justify-between gap-3 mb-1">
                    <h3 className="font-heading text-2xl text-white tracking-wide leading-[1.15]">{b.name}</h3>
                    {b.abv && (
                      <span className="shrink-0 inline-flex items-center rounded-full bg-amber/15 border border-amber/30 text-amber text-xs font-bold px-2.5 py-1">{b.abv}</span>
                    )}
                  </div>
                  <p className="text-[11px] text-amber/85 font-semibold uppercase tracking-[0.18em] mb-3">{b.brewery}</p>
                  <p className="text-sm text-white/80 leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Brewery & food tours via GetYourGuide */}
      <section className="py-16 bg-night">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-ice/10 border border-ice/30 text-ice text-[11px] font-semibold uppercase tracking-widest mb-3">
              <Compass size={11} />
              {t('craftBeer.tours.kicker')}
            </div>
            <h2 className="font-heading text-3xl sm:text-4xl text-white tracking-wide mb-3">
              {t('craftBeer.tours.title')}
            </h2>
            <p className="text-white/80 text-sm sm:text-base max-w-2xl mx-auto max-lg:w-fit max-lg:text-left">
              {t('craftBeer.tours.sub')}
            </p>
          </div>

          {/* GYG widget — auto-populated by the Integration Analyzer in <head>.
              q note: GYG has zero brewery/distillery inventory in Lapland — the
              old "brewery beer tour tasting" q fell back to aurora/fishing
              bestsellers. Current q title-matches the Lappish dinner/tasting
              products the section copy also promises (verified 6/6 food results
              in en/fi/de/ja via the widget frame endpoint, 2026-07-07). */}
          <div
            ref={gygRef}
            key={`gyg-${lang}`}
            data-gyg-widget="activities"
            data-gyg-partner-id="VRMKD7N"
            data-gyg-number-of-items="6"
            data-gyg-cmp="laplandbars-craftbeer"
            data-gyg-q="food tasting Lappish dinner Rovaniemi"
            data-gyg-locale-code={GYG_LOCALE[lang] ?? 'en-US'}
            data-gyg-currency="EUR"
            className={gygBlocked ? 'h-0 overflow-hidden' : 'min-h-[200px]'}
          />

          {gygBlocked && (
            <div>
              <p className="text-white/80 text-sm leading-relaxed max-w-xl mx-auto w-fit text-center max-lg:text-left mb-6">
                {GYG_FALLBACK_LEAD[lang] ?? GYG_FALLBACK_LEAD.en}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {GYG_FALLBACK_CARDS.map((card) => {
                  const Icon = card.icon;
                  return (
                    <a
                      key={card.sid}
                      href={gygSearchLink(card.q, card.sid, lang as Locale)}
                      target="_blank"
                      rel="sponsored nofollow noopener"
                      className="bar-card bar-card-hover group flex flex-col p-6 no-underline"
                    >
                      <span className="grid place-items-center w-10 h-10 rounded-full bg-amber/15 border border-amber/40 text-amber mb-3">
                        <Icon className="w-5 h-5" strokeWidth={2} />
                      </span>
                      <span className="text-white font-semibold text-sm mb-1.5 flex items-center gap-1">
                        {card.title[lang] ?? card.title.en}
                        <ArrowUpRight className="w-3.5 h-3.5 text-amber opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                      </span>
                      <span className="text-white/70 text-xs leading-relaxed">
                        {card.desc[lang] ?? card.desc.en}
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          {/* Fallback link if GYG returns no brewery-specific results — GYG search
              (resolves to live results, never 404s a stale product slug) */}
          <div className="mt-8 text-center">
            <GygSearchCta
              query="Rovaniemi brewery tour tasting"
              sid="craftbeer_gyg_search_rovaniemi"
              variant="link"
            >
              {t('craftBeer.tours.fallback')}
            </GygSearchCta>
          </div>
        </div>
      </section>

      {/* Stay near the brewery */}
      <section className="py-16 bg-night/95">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bar-card bg-gradient-to-br from-white/[0.05] via-night/0 to-white/[0.02] p-8 sm:p-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="md:col-span-2">
                <p className="text-amber text-[11px] font-semibold uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <Hotel size={11} />
                  {t('craftBeer.stay.kicker')}
                </p>
                <h3 className="font-heading text-2xl sm:text-3xl text-white tracking-wide mb-3">
                  {t('craftBeer.stay.title')}
                </h3>
                <p className="text-white/80 text-sm leading-relaxed">
                  {t('craftBeer.stay.body')}
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <AffiliateCTA
                  partner="hotels"
                  sid="craftbeer_stay_rovaniemi"
                  destination="Rovaniemi, Finland"
                  className="inline-flex items-center justify-between gap-2 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-amber/30 px-4 py-2.5 rounded-xl text-white text-sm font-semibold transition-all no-underline"
                >
                  <span className="flex items-center gap-2"><Hotel size={14} className="text-amber" /> {t('craftBeer.stay.ctaRovaniemi')}</span>
                  <ExternalLink size={13} className="text-white/75" />
                </AffiliateCTA>
                <AffiliateCTA
                  partner="hotels"
                  sid="craftbeer_stay_tornio"
                  destination="Tornio, Finland"
                  className="inline-flex items-center justify-between gap-2 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-amber/30 px-4 py-2.5 rounded-xl text-white text-sm font-semibold transition-all no-underline"
                >
                  <span className="flex items-center gap-2"><Hotel size={14} className="text-amber" /> {t('craftBeer.stay.ctaTornio')}</span>
                  <ExternalLink size={13} className="text-white/75" />
                </AffiliateCTA>
              </div>
            </div>
          </div>
          <AffiliateDisclosure variant="full" className="mt-10 text-white/75 max-w-2xl mx-auto" />
        </div>
      </section>
    </>
  );
}
