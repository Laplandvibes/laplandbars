import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLocale } from '../../i18n/useLocale';
import type { Locale } from '../../i18n/config';
import AffiliateCTA from '../AffiliateCTA';
import { BAR_CITIES, barsForCity, regionFor } from '../../data/barCities';
import type { KuvaNimi } from '../../data/kuvat';
import Kuva from '../Kuva';
import { Nuoli } from '../evOsat';
import { KYLAT, type KylaSlug } from './data';
import { HUBISANAT } from './hubisanat';

/**
 * Etusivun yläosa ja sivuston oma toiminto (7.12.2026, uusi ilme 25.12.2026): kävijä valitsee paikkakunnan, ja koko yläosan kuva, baarien
 * määrä, lämpötila nyt ja revontulten mahdollisuus tänä yönä vaihtuvat. Pinkki nappi vie paikkakunnan baareihin, reunustettu majoitukseen.
 *
 * Sää ja revontulet tulevat osoitteesta /api/kylat-nyt (functions/api/kylat-nyt.ts): Ilmatieteen laitoksen ennuste kuluvalle tunnille ja
 * hubin ja sovelluksen revontuliarvio. Tähän ei kirjoiteta lukuja. Jos vastaus puuttuu, valinta ja baarit toimivat silti.
 *
 * Kuvat ovat omia tai vapaalla lisenssillä (src/data/kuvat.ts). Ensimmäinen ladataan heti (index.html preload), muut vasta valinnasta.
 */
interface KylaNyt { t: number | null; type: string | null; revontulet: number | null; pimea: boolean | null }
interface ApiVastaus { aika: string; kylat: Partial<Record<KylaSlug, KylaNyt>> }

/**
 * Yläosan kuva: `kohta` puhelimella, `isoKohta` tietokoneella, `leveys` siirtää aiheen kortin vasemmalle puolelle. `kapea` on lähes neliön muotoinen
 * kuva, joka ei leviä koko ruudun levyiseksi: muuten 1920 ja 2560 px:llä näkyisi vain sen yläreuna (bars.css .lb-etu-kuva--kapea).
 */
const YLAKUVAT: Record<KylaSlug, { kuva: KuvaNimi; kohta?: string; isoKohta?: string; leveys?: string; kapea?: boolean }> = {
  rovaniemi: { kuva: 'etu-rovaniemi', kohta: '50% 60%', kapea: true },
  levi: { kuva: 'levi', kohta: '52% 40%', isoKohta: '50% 0%', leveys: '118%' },
  yllas: { kuva: 'yllas', kohta: '60% 60%', isoKohta: '50% 62%', leveys: '122%' },
  saariselka: { kuva: 'saariselka', kohta: '62% 40%', isoKohta: '50% 40%', leveys: '136%' },
  ruka: { kuva: 'ruka', kohta: '40% 50%', isoKohta: '50% 48%' },
  pyha: { kuva: 'pyha', kohta: '40% 20%', isoKohta: '50% 16%' },
  luosto: { kuva: 'luosto', kohta: '45% 50%', isoKohta: '50% 60%', leveys: '112%' },
  salla: { kuva: 'salla', kohta: '55% 70%', isoKohta: '50% 74%', leveys: '122%' },
  'iso-syote': { kuva: 'iso-syote', kohta: '26% 100%', isoKohta: '50% 100%' },
};

/** Vastaus on reunavälimuistissa 30 min. Tätä vanhempi ei ole enää "nyt". */
const ENINTAAN = 3 * 3_600_000;
/** Majoituskumppani sivun kielen mukaan (Workerin SEMBO_MARKETS). */
const SEMBO: Locale[] = ['fi', 'sv', 'de', 'en'];
const NB = String.fromCharCode(0xa0);
const PAIKAT = Object.fromEntries(KYLAT.map((k) => [k.slug, { maara: barsForCity(k.city).length, haku: BAR_CITIES.find((c) => c.slug === k.slug)?.stayQuery ?? '' }])) as Record<KylaSlug, { maara: number; haku: string }>;

/** −6 °C oikealla miinusmerkillä, −0 on 0. */
const aste = (t: number) => { const r = Math.round(t); return `${r < 0 ? '−' : ''}${Math.abs(r)}${NB}°C`; };
/** Sama pyöristys kuin sovelluksessa ja hubissa: viiden välein, alle viisi on "< 5 %". */
const osuus = (p: number) => (p < 5 ? `<${NB}5${NB}%` : `${Math.round(p / 5) * 5}${NB}%`);
const klo = (iso: string, lang: string) => {
  try { return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, { hour: 'numeric', minute: '2-digit', timeZone: 'Europe/Helsinki' }).format(new Date(iso)); } catch { return iso.slice(11, 16); }
};

/** Valinta säilyy istunnon ajan: paikkakunnan sivulta palaava kävijä näkee saman valinnan (SAANNOT 135). */
const MUISTI = 'laplandbars-kyla';
const muistettu = (): KylaSlug => {
  try { const m = sessionStorage.getItem(MUISTI); return KYLAT.some((k) => k.slug === m) ? (m as KylaSlug) : KYLAT[0].slug; } catch { return KYLAT[0].slug; }
};

export default function HeroKylat() {
  const { t } = useTranslation('pages');
  const { to, locale } = useLocale();
  const hs = HUBISANAT[locale] ?? HUBISANAT.en;
  const [nyt, setNyt] = useState<ApiVastaus | null>(null);
  const [virhe, setVirhe] = useState(false);
  const [valittu, setValittu] = useState<KylaSlug>(muistettu);
  /** Avatut kuvat jäävät paikalleen, joten vaihto on pehmeä ja paluu heti valmis. */
  const [kuvat, setKuvat] = useState<KylaSlug[]>(() => [muistettu()]);

  useEffect(() => {
    let elossa = true;
    fetch('/api/kylat-nyt', { headers: { accept: 'application/json' } })
      .then((r) => (r.ok ? (r.json() as Promise<ApiVastaus>) : null))
      .catch(() => null)
      .then((d) => {
        if (!elossa) return;
        const at = d ? Date.parse(d.aika) : NaN;
        if (d && d.kylat && Number.isFinite(at) && Date.now() - at < ENINTAAN) setNyt(d); else setVirhe(true);
      });
    return () => { elossa = false; };
  }, []);

  const valitse = (k: KylaSlug) => {
    setKuvat((v) => (v.includes(k) ? v : [...v, k]));
    setValittu(k);
    try { sessionStorage.setItem(MUISTI, k); } catch { /* yksityinen ikkuna */ }
  };

  const kyla = KYLAT.find((k) => k.slug === valittu)!;
  const tila = nyt?.kylat[kyla.slug] ?? null;
  const nimi = (s: KylaSlug) => t(`cities.${s}.name`) as string;
  const at = t(`cities.${kyla.slug}.at`) as string;
  const alue = regionFor(kyla.city);
  const paikka = PAIKAT[kyla.slug];
  // Majoitusnappia ei näytetä, jos kumppani veisi omalle etusivulleen (data.ts tripCom).
  const majoitus = SEMBO.includes(locale) || kyla.tripCom !== false;
  const revontulet = useMemo(() => {
    if (!tila) return null;
    if (tila.pimea === false) return { arvo: hs.liianValoisaa, sana: true };
    return tila.pimea && tila.revontulet != null ? { arvo: osuus(tila.revontulet), sana: false } : null;
  }, [tila, hs]);
  const ladataan = !nyt && !virhe;

  return (
    <section className="lb-etu" aria-labelledby="lb-h1">
      <div className="lb-etu-kuvat">
        {kuvat.map((s, i) => {
          const y = YLAKUVAT[s];
          return (
            <div key={s} className={`lb-etu-kuva${y.kapea ? ' lb-etu-kuva--kapea' : ''}${s === valittu ? ' on' : ''}`} aria-hidden={s === valittu ? undefined : true}
              style={{ '--kohta': y.kohta, '--kohta-iso': y.isoKohta, '--leveys': y.leveys } as CSSProperties}>
              <Kuva nimi={y.kuva} sizes={y.kapea ? '(min-width: 1024px) calc(400px + 57vw), 100vw' : '(min-width: 1024px) 120vw, 100vw'} tarkea={i === 0} />
            </div>
          );
        })}
      </div>

      <div className="ev-sisus lb-etu-sisus">
        <div className="lb-etu-teksti">
          <h1 id="lb-h1">{t('home.hero.title')}</h1>
          <p>{t('home.heroCities.lead')}</p>
        </div>

        <div className="lb-valinta">
          <div>
            <p className="lb-valinta-ots" id="lb-valinta">{t('home.heroCities.title')}</p>
            <ul className="lb-kylat" aria-labelledby="lb-valinta">
              {KYLAT.map((k) => {
                const kt = nyt?.kylat[k.slug]?.t;
                return (
                  <li key={k.slug}>
                    <button type="button" aria-pressed={k.slug === valittu} onClick={() => valitse(k.slug)} data-umami-event="hero_cities_valinta" data-umami-event-kyla={k.slug}>
                      <span>{nimi(k.slug)}</span>
                      {ladataan ? <span aria-busy="true">…</span> : kt != null ? <span>{aste(kt)}</span> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="lb-tulos" aria-live="polite" aria-busy={ladataan || undefined} data-kyla={kyla.slug}>
            <p className="lb-tulos-nimi">{t('cities.shared.countLabel', { count: paikka.maara, at })}</p>
            <p className="lb-tulos-kuvaus">{alue ? `${alue}. ` : ''}{t(`cities.${kyla.slug}.tagline`)}</p>
            {virhe || (nyt && !tila) ? (
              <p className="lb-tulos-pieni" style={{ marginBottom: 12 }}>{t('home.heroCities.noWeather')}</p>
            ) : (
              <dl>
                <div className={!ladataan && !revontulet ? 'lb-koko' : undefined}>
                  <dt>{(tila?.type && hs.saa[tila.type]) || ' '}</dt>
                  <dd>{tila?.t != null ? aste(tila.t) : '…'}</dd>
                </div>
                {(ladataan || revontulet) && (
                  <div>
                    <dt>{hs.revontuletOtsikko}</dt>
                    <dd className={revontulet?.sana ? 'lb-sana' : undefined}>{revontulet?.arvo ?? '…'}</dd>
                  </div>
                )}
              </dl>
            )}
            <Link to={to(`/city/${kyla.slug}`)} className="ev-nappi ev-nappi--teko" data-umami-event="hero_cities_opas" data-umami-event-kyla={kyla.slug}>
              {t(`cities.${kyla.slug}.barsCta`)}<Nuoli />
            </Link>
            {majoitus && (
              <AffiliateCTA partner="hotels" sid={`hero_city_${kyla.slug.replace(/-/g, '_')}`} destination={paikka.haku} className="ev-nappi ev-nappi--toinen">
                {t(`cities.${kyla.slug}.hotelCta`)}<Nuoli suunta="ulos" />
              </AffiliateCTA>
            )}
            <p className="lb-tulos-pieni">
              {nyt && tila ? `${t('home.heroCities.read', { d: klo(nyt.aika, locale) })}. ` : ''}{majoitus ? t('home.heroCities.disclosure') : ''}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
