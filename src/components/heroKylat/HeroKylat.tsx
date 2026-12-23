import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Beer, Cloud, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, MapPin, Sparkles, Sun, Thermometer } from 'lucide-react';
import { useLocale } from '../../i18n/useLocale';
import type { Locale } from '../../i18n/config';
import AffiliateCTA from '../AffiliateCTA';
import { BARS, isSummerSeason } from '../../data/images';
import { BAR_CITIES, barsForCity, regionFor } from '../../data/barCities';
import { creditFor } from '../../data/photoCredits';
import { venuePhoto, PHOTO_BY } from '../../lib/venueImage';
import { photoAlt } from '../PhotoCredit';
import { SUMMER_HERO_ALT } from '../../data/photoAlts';
import { KYLAT, type KylaSlug } from './data';
import { HUBISANAT } from './hubisanat';
import './heroKylat.css';

/**
 * Front-page hero: "where to for a drink tonight?", answered with the site's own nine bar towns and villages and their
 * conditions now (7.12.2026).
 *
 * Same structure as the network hub's approved hero (laplandvibes HeroKohteet) and the December 2026 heroes of
 * laplandhoteldeals, laplandweddings, laplanddeals and laplandnature (HeroPuistot, whose CSS this copies): the photograph, the
 * reader's question as the headline, a list to pick from, and one cream card that answers for the picked place with one
 * booking button. The list is the nine places of the city pages (BAR_CITIES), in the /bars order; each row's datum is the
 * temperature now.
 *
 * Live data comes from /api/kylat-nyt (functions/api/kylat-nyt.ts): the Finnish Meteorological Institute's forecast for the
 * current hour and tonight's aurora estimate (the app's and the hub's formula). No figure is written here. A place without
 * data keeps its row and card (bars, photo, lodging) and says the weather is missing; the places are the site's own
 * content, not a feed.
 *
 * The card's photograph is one of the place's own bars, with the bar's own picture (venue-images.runtime.json, approved
 * by hand, credited to the bar's site), picked by eye per place in data.ts. Named under the place, so the picture never
 * stands for the town in general.
 *
 *  - Desktop (1024 px+): photo behind everything with one gradient on the text side, headline and the list left, the
 *    card right.
 *  - Narrower: the photo is its own clean band on top (no text on it), then the headline, the list as a swipeable row
 *    with arrows, then the card with the button first.
 */

interface KylaNyt {
  t: number | null;
  type: string | null;
  revontulet: number | null;
  pimea: boolean | null;
}
interface ApiVastaus { aika: string; kylat: Partial<Record<KylaSlug, KylaNyt>> }

const CJK = /[぀-ヿ㐀-鿿가-힯＀-￯]/;
/** No-break space as a code point: a pasted U+00A0 literal had turned into a plain space here, so units and arrows broke onto their own line. */
const NBSP = String.fromCharCode(0xa0);
/** The answer is cached 30 min at the edge; older than this is not "now". */
const MAX_AGE = 3 * 3_600_000;
/** Lodging partner by page language (Worker SEMBO_MARKETS; CLAUDE.md: name the partner the button reaches). */
const SEMBO_LANGS: Locale[] = ['fi', 'sv', 'de', 'en'];

/** Seasonal photo of the hero, the same two files and month rule as the old hero (isSummerSeason, May–September).
 *  The srcsets are literal strings so the build versions each rung exactly as the preload in index.html. */
const HERO = {
  winter: {
    src: BARS.heroMain,
    avif: '/images/drive/heroMain-800.avif 800w, /images/drive/heroMain-1200.avif 1200w',
    webp: '/images/drive/heroMain-800.webp 800w, /images/drive/heroMain-1200.webp 1200w',
    avifDesk: '/images/drive/heroMain-1920.avif 1920w, /images/drive/heroMain-2400.avif 2400w',
    webpDesk: '/images/drive/heroMain-1920.webp 1920w, /images/drive/heroMain.webp 2400w',
    width: 2400, height: 1680,
  },
  summer: {
    src: BARS.heroMainSummer,
    avif: '/images/drive/heroMain-summer-800.avif 800w, /images/drive/heroMain-summer-1200.avif 1200w',
    webp: '/images/drive/heroMain-summer-800.webp 800w, /images/drive/heroMain-summer-1200.webp 1200w',
    avifDesk: '/images/drive/heroMain-summer-1200.avif 1200w, /images/drive/heroMain-summer-1536.avif 1536w',
    webpDesk: '/images/drive/heroMain-summer-1200.webp 1200w, /images/drive/heroMain-summer.webp 1536w',
    width: 1536, height: 864,
  },
} as const;
const PHONE = '(max-width: 767px)';
const DESK = '(min-width: 768px)';

/** Line width in em: a Bebas Neue capital is about 0.4 em, a CJK glyph about 1.05 em. */
const emWidth = (s: string): number =>
  [...s].reduce((w, ch) => w + (CJK.test(ch) ? 1.05 : ch === ' ' || ch === NBSP ? 0.25 : 0.4), 0);

/** One line when it fits the desktop column, otherwise two lines split at the most even space. */
const ONE_LINE_EM = 5.8;
function titleLines(s: string, cjk: boolean): string[] {
  if (cjk) {
    const i = s.search(/[、，,]\s*/);
    return i > 0 ? [s.slice(0, i + 1), s.slice(i + 1).trim()] : [s];
  }
  if (emWidth(s) <= ONE_LINE_EM) return [s];
  let best: string[] = [s];
  let least = Infinity;
  for (let i = s.indexOf(' '); i > 0; i = s.indexOf(' ', i + 1)) {
    const r = [s.slice(0, i), s.slice(i + 1)];
    const m = Math.max(...r.map(emWidth));
    if (m < least) { least = m; best = r; }
  }
  return best;
}

/** −6 °C with a real minus and a no-break space; −0 reads 0. */
function temp(t: number): string {
  const r = Math.round(t);
  return `${r < 0 ? '−' : ''}${Math.abs(r)}${NBSP}°C`;
}

/** Same rounding as the app and the hub: to 5, under 5 reads "< 5 %". */
function chance(pct: number): string {
  return pct < 5 ? `<${NBSP}5${NBSP}%` : `${Math.round(pct / 5) * 5}${NBSP}%`;
}

function readAt(iso: string, lang: string): string {
  try { return new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit' }).format(new Date(iso)); } catch { return iso.slice(11, 16); }
}

function SkyIcon({ type }: { type: string | null }) {
  const p = { 'aria-hidden': true } as const;
  switch (type) {
    case 'clear': return <Sun {...p} />;
    case 'partly': return <CloudSun {...p} />;
    case 'cloudy': return <Cloud {...p} />;
    case 'fog': return <CloudFog {...p} />;
    case 'snow': case 'sleet': return <CloudSnow {...p} />;
    case 'rain': case 'freezing': return <CloudRain {...p} />;
    case 'thunder': return <CloudLightning {...p} />;
    default: return <Thermometer {...p} />;
  }
}

/** The bar whose own picture the card shows: the one picked by eye in data.ts (a bar or a bar night, not a dish or a
 *  facade), else the first bar of the place that has a picture. */
function kuvaBaari(city: string, valittu: string) {
  const list = barsForCity(city);
  const bar = list.find((b) => b.name === valittu && venuePhoto(b.name)) ?? list.find((b) => venuePhoto(b.name)) ?? null;
  const photo = bar ? venuePhoto(bar.name) : null;
  return bar && photo ? { name: bar.name, photo } : null;
}

const KUVAT = Object.fromEntries(KYLAT.map((k) => [k.slug, kuvaBaari(k.city, k.kuvaBaari)])) as Record<KylaSlug, ReturnType<typeof kuvaBaari>>;
const MAARAT = Object.fromEntries(KYLAT.map((k) => [k.slug, barsForCity(k.city).length])) as Record<KylaSlug, number>;
const HAKU = Object.fromEntries(BAR_CITIES.map((c) => [c.slug, c.stayQuery])) as Record<string, string>;

export default function HeroKylat() {
  const { t } = useTranslation('pages');
  const { t: tNav } = useTranslation('nav');
  const { to, locale: lang } = useLocale();
  const hs = HUBISANAT[lang] ?? HUBISANAT.en;
  const h = (k: string, o?: Record<string, unknown>) => t(`home.heroCities.${k}`, o) as string;

  const [nyt, setNyt] = useState<ApiVastaus | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch('/api/kylat-nyt', { headers: { accept: 'application/json' } })
      .then((r) => (r.ok ? (r.json() as Promise<ApiVastaus>) : null))
      .catch(() => null)
      .then((d) => {
        if (!alive) return;
        const at = d ? Date.parse(d.aika) : NaN;
        // A stale answer counts as a failed one: the card speaks of now.
        if (d && d.kylat && Number.isFinite(at) && Date.now() - at < MAX_AGE) setNyt(d); else setFailed(true);
      });
    return () => { alive = false; };
  }, []);

  const [picked, setPicked] = useState<KylaSlug>(KYLAT[0].slug);
  const [touched, setTouched] = useState(false);
  const [wide, setWide] = useState(false);
  const intent = useRef(0);
  const listRef = useRef<HTMLUListElement | null>(null);
  const scrolled = useRef<KylaSlug | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => { mq.removeEventListener('change', on); window.clearTimeout(intent.current); };
  }, []);

  const pick = useCallback((k: KylaSlug) => {
    window.clearTimeout(intent.current);
    setTouched(true);
    setPicked(k);
  }, []);
  /** The pointer picks after a short pause, so crossing the list does not flicker the card. */
  const hover = (k: KylaSlug) => {
    window.clearTimeout(intent.current);
    intent.current = window.setTimeout(() => pick(k), 90);
  };

  const loading = !nyt && !failed;
  const partner = lang === 'en' ? 'Sembo or Trip.com' : SEMBO_LANGS.includes(lang) ? 'Sembo' : 'Trip.com';
  const name = (s: KylaSlug) => t(`cities.${s}.name`) as string;
  const at = (s: KylaSlug) => t(`cities.${s}.at`) as string;

  const idx = Math.max(0, KYLAT.findIndex((k) => k.slug === picked));
  const kyla = KYLAT[idx];
  const prev = idx > 0 ? KYLAT[idx - 1] : null;
  const next = idx < KYLAT.length - 1 ? KYLAT[idx + 1] : null;

  // Narrow screens: bring the picked place into the middle of the row (the row moves, the page does not).
  useEffect(() => {
    if (!touched || scrolled.current === picked || wide) return;
    scrolled.current = picked;
    const ul = listRef.current;
    const li = ul?.querySelector<HTMLElement>('button.bkh-on')?.parentElement;
    if (!ul || !li) return;
    const left = li.offsetWidth > ul.clientWidth - 28 ? li.offsetLeft - 8 : li.offsetLeft - (ul.clientWidth - li.offsetWidth) / 2;
    ul.scrollTo({ left: Math.max(0, left), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [wide, picked, touched]);

  // The row fades only on the side that has more places (heroKylat.css: data-alku-ohi, data-lopussa).
  useEffect(() => {
    const ul = listRef.current;
    if (!ul || wide) return;
    const update = () => {
      const max = ul.scrollWidth - ul.clientWidth;
      ul.toggleAttribute('data-alku-ohi', ul.scrollLeft > 1);
      ul.toggleAttribute('data-lopussa', ul.scrollLeft >= max - 1);
    };
    update();
    ul.addEventListener('scroll', update, { passive: true });
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    if (ro) { ro.observe(ul); ul.querySelectorAll('li').forEach((li) => ro.observe(li)); }
    return () => { ul.removeEventListener('scroll', update); ro?.disconnect(); };
  }, [wide]);

  // ── The picked place's card ─────────────────────────────────────────
  const tila = nyt?.kylat[kyla.slug] ?? null;
  /** List comma of the language: Japanese 、, Chinese ，, others ", ". */
  const pilkku = lang === 'ja' ? '、' : lang === 'zh-CN' ? '，' : ', ';
  const saa = useMemo(() => {
    const out: { key: string; icon: ReactNode; main: ReactNode; sub?: ReactNode }[] = [];
    if (!tila) return out;
    if (tila.t != null) {
      const sky = tila.type ? hs.saa[tila.type] : null;
      out.push({ key: 't', icon: <SkyIcon type={tila.type} />, main: temp(tila.t), sub: sky ?? undefined });
    }
    if (tila.pimea === false) {
      out.push({ key: 'rv', icon: <Sparkles aria-hidden="true" />, main: hs.liianValoisaa, sub: hs.revontuletOtsikko });
    } else if (tila.pimea && tila.revontulet != null) {
      out.push({ key: 'rv', icon: <Sparkles aria-hidden="true" />, main: chance(tila.revontulet), sub: `${hs.revontuletOtsikko}${pilkku}${hs.arvio}` });
    }
    return out;
  }, [tila, hs, pilkku]);

  const ctaSid = `hero_city_${kyla.slug.replace(/-/g, '_')}`;
  /** No booking button where the button would reach the partner's front page (data.ts `tripCom`). */
  const varattava = partner === 'Sembo' || kyla.tripCom !== false;
  const kuva = KUVAT[kyla.slug];
  const maara = MAARAT[kyla.slug];
  const region = regionFor(kyla.city);

  // ── Headline: the site's own h1 words stay as the small line, the question is the large one ──
  const oldH1 = `${t('home.hero.headlineLine1')}${lang === 'ja' || lang === 'zh-CN' ? '' : ' '}${t('home.hero.headlineLine2')}`.replace(/\s+/g, ' ').trim()
    // The small line is a label: the old two-line h1's closing full stop (es, pt-BR, zh-CN) goes.
    .replace(/[.。]$/, '');
  const title = h('title');
  const cjkTitle = CJK.test(title);
  // CJK lines break after the comma with no space between them (the h1 reads as one sentence).
  const lines = titleLines(title, cjkTitle);
  const em = Math.max(...lines.map(emWidth), 1);
  const lead = h('lead');
  // The desktop list is set as large as its longest name allows (name in em plus the temperature beside it).
  const listEm = Math.max(1, ...KYLAT.map((k) => emWidth(name(k.slug)) + 2.6)) * 1.05;

  // ── Photograph: the same seasonal photo the old hero showed ──
  const hero = isSummerSeason() ? HERO.summer : HERO.winter;
  const heroCredit = creditFor(hero.src);
  const heroAlt = photoAlt(hero.src, SUMMER_HERO_ALT, lang);

  const linkit = (
    <>
      <Link to={to('/bars')} className="bkh-linkki" data-umami-event="hero_cities_kaikki">{(t('cities.shared.allBars') as string).replace(/\s*→\s*$/, '')}{NBSP}&rarr;</Link>
      <Link to={to('/ice-bars')} className="bkh-linkki" data-umami-event="hero_cities_jaabaarit">{tNav('links.iceBars')}{NBSP}&rarr;</Link>
    </>
  );

  return (
    <section className="bkh" aria-labelledby="bkh-h1">
      <div className="bkh-kehys">
        <div className="bkh-media">
          <picture>
            <source type="image/avif" media={PHONE} sizes="100vw" srcSet={hero.avif} />
            <source type="image/webp" media={PHONE} sizes="100vw" srcSet={hero.webp} />
            <source type="image/avif" media={DESK} sizes="100vw" srcSet={hero.avifDesk} />
            <source type="image/webp" media={DESK} sizes="100vw" srcSet={hero.webpDesk} />
            <img src={hero.src} alt={heroAlt} className="bkh-kuva" fetchPriority="high" decoding="async" loading="eager"
              width={hero.width} height={hero.height} />
          </picture>
          <div className="bkh-liuku" aria-hidden="true" />
        </div>
      </div>

      <div className="bkh-in">
        <div className="bkh-vasen">
          <h1 id="bkh-h1" className="bkh-h1">
            <span className="bkh-yla">{oldH1}</span>{' '}
            <span className="bkh-iso" data-rivit={lines.length} style={{ ['--h1-em' as string]: em.toFixed(2) } as CSSProperties}>
              {lines.map((r, i) => <span key={i} className="bkh-rivi-o">{r}{i < lines.length - 1 && !cjkTitle ? ' ' : ''}</span>)}
            </span>
          </h1>
          <p className={`bkh-lead${(CJK.test(lead) ? lead.length > 48 : lead.length > 105) ? ' bkh-lead-pitka' : ''}`}>{lead}</p>

          <div className="bkh-karuselli" style={{ ['--lista-em' as string]: listEm.toFixed(2) } as CSSProperties}>
            <button type="button" className="bkh-nuoli bkh-nuoli-e" disabled={!prev} aria-label={prev ? name(prev.slug) : undefined}
              onClick={() => prev && pick(prev.slug)} data-umami-event="hero_cities_nuoli" data-umami-event-suunta="edellinen">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
            </button>
            <ul className="bkh-lista" ref={listRef} aria-label={h('listLabel')}>
              {KYLAT.map((k, i) => {
                const on = i === idx;
                const kt = nyt?.kylat[k.slug]?.t;
                return (
                  <li key={k.slug}>
                    <button
                      type="button"
                      className={on ? 'bkh-on' : undefined}
                      aria-pressed={on}
                      onMouseEnter={() => hover(k.slug)}
                      onMouseLeave={() => window.clearTimeout(intent.current)}
                      onFocus={() => pick(k.slug)}
                      onClick={() => pick(k.slug)}
                      data-umami-event="hero_cities_valinta"
                      data-umami-event-kyla={k.slug}
                    >
                      <span className="bkh-nimi">{name(k.slug)}</span>
                      {loading ? <span className="bkh-arvo" aria-busy="true">…</span>
                        : kt != null ? <span className="bkh-arvo">{temp(kt)}</span> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
            <button type="button" className="bkh-nuoli bkh-nuoli-s" disabled={!next} aria-label={next ? name(next.slug) : undefined}
              onClick={() => next && pick(next.slug)} data-umami-event="hero_cities_nuoli" data-umami-event-suunta="seuraava">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
            </button>
          </div>
          <p className="bkh-linkit bkh-kaikki-tk">{linkit}</p>
        </div>

        <div className="bkh-tieto" aria-live="polite" aria-busy={loading || undefined} data-kyla={kyla.slug}
          data-ei-varausta={varattava ? undefined : ''}>
          <div className="bkh-paa">
            <div className="bkh-foto-s">
              <div className="bkh-foto-k">
                {/* Card photo box: about 130 px on phones, 330 px on tablets, 440 px on desktop. The bar's own picture is
                    800 px wide, so one file serves every width. */}
                {kuva && (
                  <img key={kuva.photo.src} className="bkh-foto" src={kuva.photo.src} alt={kuva.name} width={kuva.photo.width}
                    height={kuva.photo.height} decoding="async" />
                )}
              </div>
              {/* The source under the photo on phones, in its corner from tablets up (the bar cards' own rule:
                  "Kuva: <domain>", small at the photo's lower edge). */}
              {kuva && (
                <p className="bkh-kuvaaja">
                  {PHOTO_BY[lang]}:{' '}
                  {kuva.photo.sourceUrl ? <a href={kuva.photo.sourceUrl} target="_blank" rel="noopener">{kuva.photo.credit}</a> : kuva.photo.credit}
                </p>
              )}
            </div>
            <div className="bkh-paa-t">
              <p className="bkh-tieto-nimi">{name(kyla.slug)}</p>
              {(region || kuva) && (
                <p className="bkh-meta">
                  {region && <span className="bkh-paikka"><MapPin aria-hidden="true" />{region}</span>}
                  {kuva && <span>{h('pictured', { name: kuva.name })}</span>}
                </p>
              )}
              <p className="bkh-kuvaus">{t(`cities.${kyla.slug}.tagline`)}</p>
            </div>
          </div>

          {/* Facts and the button: one column beside the photo on tablets (button first there), plain flow elsewhere. */}
          <div className="bkh-oikea">
            <ul className="bkh-faktat">
              <li>
                <Beer aria-hidden="true" />
                <span>
                  <b>{t('cities.shared.countLabel', { count: maara, at: at(kyla.slug) })}</b>
                  <Link to={to(`/city/${kyla.slug}`)} className="bkh-opas" data-umami-event="hero_cities_opas" data-umami-event-kyla={kyla.slug}>
                    {(t('cities.shared.cityPageCta', { name: name(kyla.slug) }) as string).replace(/\s*→\s*$/, '')}{NBSP}&rarr;
                  </Link>
                </span>
              </li>
              {loading ? (
                <li className="bkh-lataa-rivi" aria-hidden="true"><Thermometer aria-hidden="true" /><span className="bkh-viiva" /></li>
              ) : saa.length > 0 ? saa.map((f) => (
                <li key={f.key}>
                  {f.icon}
                  <span><b>{f.main}</b>{f.sub && <span className="bkh-ala">{f.sub}</span>}</span>
                </li>
              )) : (
                <li><Thermometer aria-hidden="true" /><span className="bkh-ala">{h('noWeather')}</span></li>
              )}
            </ul>

            {varattava && <div className="bkh-tieto-ala">
              <div className="bkh-rivi">
                <p className="bkh-missa">{h('priceAt', { partner })}</p>
                <AffiliateCTA partner="hotels" sid={ctaSid} destination={HAKU[kyla.slug]} className="bkh-nappi bkh-varaa">
                  {t('cities.shared.stayCta', { name: name(kyla.slug), at: at(kyla.slug) })}
                </AffiliateCTA>
              </div>
              {nyt && saa.length > 0 && (
                <p className="bkh-nahty"><span className="bkh-piste" aria-hidden="true" />{h('read', { d: readAt(nyt.aika, lang) })}</p>
              )}
              <p className="bkh-ilmoitus">{h('disclosure')}</p>
            </div>}
            {!varattava && nyt && saa.length > 0 && (
              <p className="bkh-nahty"><span className="bkh-piste" aria-hidden="true" />{h('read', { d: readAt(nyt.aika, lang) })}</p>
            )}
          </div>
        </div>

        <p className="bkh-linkit bkh-kaikki-kapea">{linkit}</p>

        {heroCredit && (
          <p className="bkh-krediitti">
            {PHOTO_BY[lang]}:{' '}
            {/* Own photograph: the site's own credit line with the place (PhotoCredit ImageMark), because the counter is in
                Tornio, which is not one of the nine places in the list. */}
            {heroCredit.own ? <span translate="no">LaplandVibes{heroCredit.place ? ` · ${heroCredit.place}` : ''}</span> : <>
            {heroCredit.sourceUrl ? <a href={heroCredit.sourceUrl} target="_blank" rel="noopener">{heroCredit.author}</a> : heroCredit.author}
            {heroCredit.license ? (heroCredit.licenseUrl
              ? <>{', '}<a href={heroCredit.licenseUrl} target="_blank" rel="license noopener">{heroCredit.license}</a></>
              : `, ${heroCredit.license}`) : null}
            </>}
          </p>
        )}
      </div>
    </section>
  );
}
