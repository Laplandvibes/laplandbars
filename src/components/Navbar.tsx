import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Menu, X } from 'lucide-react';
import EcosystemMenu from '../shared/EcosystemMenu';
import LanguageSwitcher from '../i18n/LanguageSwitcher';
import { useLocale } from '../i18n/useLocale';
import { BAR_CITIES, barsForCity } from '../data/barCities';
import { KYLAT } from './heroKylat/data';
import '../shared/uusiIlme/ylapalkki.css';
import './ylaosa.css';

/**
 * Valkoinen yläpalkki ja sininen vasen pää kuten koko verkostossa (Hero 23.12.2026). Sanamerkki on virallinen tiedosto
 * (Shared/brandi/sivustot/tummalle), leveys 7,85 em. Koko puhelimella ja tabletilla vapaan tilan mukaan (index.css LV-NAV-SANAMERKKI).
 */
const SUHDE = 7.849;
const WM_STYLE = { '--lv-wm-k': SUHDE } as CSSProperties;

const SIVUT = [
  { key: 'bars', polku: '/bars' },
  { key: 'iceBars', polku: '/ice-bars' },
  { key: 'apresSki', polku: '/apres-ski' },
  { key: 'cocktails', polku: '/cocktails' },
  { key: 'craftBeer', polku: '/craft-beer' },
  { key: 'drinkingCulture', polku: '/drinking-culture' },
] as const;
/** Paikkakunnat samassa järjestyksessä kuin etusivun valinnassa. */
const KAUPUNGIT = KYLAT.map((k) => BAR_CITIES.find((c) => c.slug === k.slug)!);

/** Sama sivu loppukauttaviivasta riippumatta. */
const sama = (a: string, b: string) => a.replace(/\/+$/, '') === b.replace(/\/+$/, '');

export default function Navbar() {
  const [vieritetty, setVieritetty] = useState(false);
  const [auki, setAuki] = useState(false);
  const [paikat, setPaikat] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const ajastin = useRef<number | undefined>(undefined);
  const { pathname } = useLocation();
  const { t } = useTranslation('nav');
  const { t: tp } = useTranslation('pages');
  const { to, locale } = useLocale();
  const nyt = (polku: string) => sama(pathname, to(polku));
  const kylaNyt = KAUPUNGIT.some((c) => nyt(`/city/${c.slug}`));

  useEffect(() => {
    const on = () => setVieritetty(window.scrollY > 50);
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setAuki(false); setPaikat(false); }, [pathname]);

  useEffect(() => {
    if (!paikat) return;
    const nappain = (e: KeyboardEvent) => { if (e.key === 'Escape') setPaikat(false); };
    const alas = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setPaikat(false); };
    document.addEventListener('keydown', nappain);
    document.addEventListener('mousedown', alas);
    return () => { document.removeEventListener('keydown', nappain); document.removeEventListener('mousedown', alas); };
  }, [paikat]);
  // Puhelimen valikko: sivu ei vieri alla, ja Escape sulkee.
  useEffect(() => {
    if (!auki) return;
    const ennen = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const nappain = (e: KeyboardEvent) => { if (e.key === 'Escape') setAuki(false); };
    document.addEventListener('keydown', nappain);
    return () => { document.body.style.overflow = ennen; document.removeEventListener('keydown', nappain); };
  }, [auki]);
  const kohta = (v: boolean) => { window.clearTimeout(ajastin.current); ajastin.current = window.setTimeout(() => setPaikat(v), 150); };

  const nimi = (slug: string) => tp(`cities.${slug}.name`);
  const kylalista = tp('home.heroCities.listLabel');
  const kaikki = tp('cities.shared.allBars').replace(/\s*→\s*$/, '');
  const luokka = (on: boolean) => `inline-flex min-h-9 items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium no-underline transition-colors ${on ? 'yp-linkki yp-nyt' : 'yp-linkki'}`;

  return (
    <header className={`yp${vieritetty ? ' yp--vieritetty' : ''} fixed top-0 inset-x-0 z-50`}>
      <div className="lv-navrivi max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6 h-16">
        <div className="lv-navvasen flex items-center gap-2 sm:gap-5 min-w-0">
          <EcosystemMenu lang={locale} currentDomain="laplandbars.com" variant="light" />
          <div className="lv-wm-paikka">
            <Link to={to('/')} className="flex items-center shrink-0 xl:mr-2 min-h-11" style={{ textDecoration: 'none' }}>
              <span translate="no" className="notranslate lv-wm text-3xl leading-none inline-block" data-lv-sanamerkki="" style={WM_STYLE}>
                <img src="/brand/laplandbars-tummalle.svg" alt="" width={1111} height={142} style={{ width: `${SUHDE}em`, maxWidth: 'none', height: 'auto', display: 'inline-block', verticalAlign: 'middle' }} />
                <span className="sr-only">#LAPLANDBARS</span>
              </span>
            </Link>
          </div>
        </div>

        <nav className="hidden xl:flex items-center gap-0.5">
          <div ref={ref} className="relative" onMouseEnter={() => kohta(true)} onMouseLeave={() => kohta(false)}>
            <button type="button" aria-expanded={paikat} aria-haspopup="true" onClick={() => { window.clearTimeout(ajastin.current); setPaikat((v) => !v); }} className={luokka(kylaNyt)}>
              {kylalista}
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${paikat ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {/* Linkit ovat HTML:ssä myös suljettuna, jotta hakukone ja linkkitarkistus näkevät ne. */}
            <div hidden={!paikat} className="absolute left-1/2 top-full z-50 mt-2 w-[440px] -translate-x-1/2 rounded-2xl border border-[#B4C7DD] bg-white p-3 shadow-[0_24px_50px_-18px_rgba(0,47,108,0.45)]">
              <div className="grid grid-cols-2">
                {KAUPUNGIT.map((c) => (
                  <Link key={c.slug} to={to(`/city/${c.slug}`)} className={`flex items-baseline justify-between gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold no-underline transition-colors hover:bg-[#EAF2FB] ${nyt(`/city/${c.slug}`) ? 'bg-[#EAF2FB] text-[#BE185D]' : 'text-[#0F172A]'}`}>
                    <span>{nimi(c.slug)}</span>
                    <span className="text-sm font-normal text-[#475569]">{barsForCity(c.city).length}</span>
                  </Link>
                ))}
                <Link to={to('/bars')} className="rounded-xl px-3 py-2.5 text-[15px] font-semibold text-[#BE185D] no-underline hover:underline">{kaikki} →</Link>
              </div>
            </div>
          </div>
          {SIVUT.map((s) => (
            <Link key={s.polku} to={to(s.polku)} className={luokka(nyt(s.polku))}>{t(`links.${s.key}`)}</Link>
          ))}
          <div className="ml-2"><LanguageSwitcher tone="light" /></div>
        </nav>

        <div className="xl:hidden flex items-center gap-2 shrink-0">
          <LanguageSwitcher tone="light" />
          <button
            type="button"
            className="yp-nappi shrink-0 flex h-11 w-11 items-center justify-center rounded-full transition-colors"
            onClick={() => setAuki((v) => !v)}
            aria-label={auki ? tp('ui.closeMenu') : t('menu')}
            aria-expanded={auki}
          >
            {auki ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Puhelimen ja tabletin valikko: koko korkeus palkin alla, rivit vähintään 48 px. */}
      {auki && createPortal(
        <>
          <button type="button" aria-label={tp('ui.closeMenu')} onClick={() => setAuki(false)} className="xl:hidden fixed inset-x-0 top-[67px] bottom-0 z-[45] hidden bg-[#002F6C]/40 md:block" />
          <nav className="xl:hidden fixed inset-x-0 top-[67px] bottom-0 z-[45] yp-peite overflow-y-auto overscroll-contain pb-10 md:left-auto md:w-[400px] md:border-l md:border-[#B4C7DD]">
            <p className="mt-4 mb-2 px-4 text-sm font-semibold text-[#475569]">{kylalista}</p>
            <div className="grid grid-cols-3 gap-2 px-4">
              {KAUPUNGIT.map((c) => (
                <Link key={c.slug} to={to(`/city/${c.slug}`)} className={`flex min-h-12 items-center justify-center rounded-xl border px-1 text-center text-[15px] leading-tight font-bold no-underline ${nyt(`/city/${c.slug}`) ? 'border-[#002F6C] bg-[#002F6C] text-white' : 'border-[#9DB4D2] bg-white text-[#002F6C]'}`}>
                  {nimi(c.slug)}
                </Link>
              ))}
            </div>
            <div className="mt-4 border-t border-[#D5E2F0]">
              {SIVUT.map((s) => (
                <Link key={s.polku} to={to(s.polku)} className={`flex min-h-[52px] items-center border-b border-l-[3px] border-b-[#D5E2F0] pl-[13px] pr-4 text-[17px] font-semibold text-[#0F172A] no-underline ${nyt(s.polku) ? 'border-l-[#DB2777] bg-[#EAF2FB]' : 'border-l-transparent'}`}>
                  {t(`links.${s.key}`)}
                </Link>
              ))}
              <Link to={to('/about')} className={`flex min-h-[52px] items-center border-l-[3px] pl-[13px] pr-4 text-[17px] font-semibold text-[#0F172A] no-underline ${nyt('/about') ? 'border-l-[#DB2777] bg-[#EAF2FB]' : 'border-l-transparent'}`}>{tp('about.h1')}</Link>
            </div>
          </nav>
        </>,
        document.body,
      )}
    </header>
  );
}
