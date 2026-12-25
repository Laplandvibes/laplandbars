import { BrowserRouter, Routes, Route, useLocation, useNavigationType } from 'react-router-dom';
import { useEffect, lazy, Suspense, type ReactNode } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import OsioonVieritys from './shared/OsioonVieritys';
import Evastelippu from './shared/evasteet/Evastelippu';
import { EVASTEET } from './evasteasetukset';
import NewsletterPopup from './components/NewsletterPopup';
const Home = lazy(() => import('./pages/Home'))
const Bars = lazy(() => import('./pages/Bars'))
const IceBars = lazy(() => import('./pages/IceBars'))
const ApresSki = lazy(() => import('./pages/ApresSki'))
const Cocktails = lazy(() => import('./pages/Cocktails'))
const CraftBeer = lazy(() => import('./pages/CraftBeer'))
const DrinkingCulture = lazy(() => import('./pages/DrinkingCulture'))
const About = lazy(() => import('./pages/About'))
const CityPage = lazy(() => import('./pages/CityPage'))
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'))
const Terms = lazy(() => import('./pages/Terms'))
const CookiePolicy = lazy(() => import('./pages/CookiePolicy'))
const NotFound = lazy(() => import('./pages/NotFound'))
import { useLocale } from './i18n/useLocale';
import LocaleAutoRedirect from './i18n/LocaleAutoRedirect';
import { AppPromoNudge } from './components/AppPromo';
import { KuvaajaProvider } from './components/KuvienTekijat';

/**
 * 🔴 The app layout's landmark, EXCEPT on /terms.
 *
 * shared/Legal/TermsContent opens its own <main>; nesting it inside this one is
 * invalid HTML and gives a screen reader two "main" regions. Its siblings
 * PrivacyContent/CookieContent open a <div>, so only /terms is affected.
 * Measured from the rendered DOM 2026-08-13 (12 network sites) -- the raw HTML
 * has zero <main> elements, so this is invisible to grep.
 *
 * Do NOT "simplify" this back to a plain <main>.
 */
function MainOrDiv({ children }: { children?: ReactNode }) {
  const { pathname } = useLocation();
  const Tag = /(^|\/)terms\/?$/.test(pathname) ? 'div' : 'main';
  return <Tag className="lv-light">{children}</Tag>;
}

/** Sivun vierityskohta selaushistorian kohdan mukaan, jotta Takaisin-nappi palauttaa kävijän samaan paikkaan (SAANNOT 135). */
const kohdat = new Map<string, number>();

/** Uusi sivu alkaa ylhäältä, ankkuri vie osioon (OsioonVieritys) ja Takaisin-nappi palauttaa entisen kohdan. */
function ScrollToTop() {
  const { pathname, hash, key } = useLocation();
  const tapa = useNavigationType();
  useEffect(() => {
    const on = () => { kohdat.set(key, window.scrollY); };
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [key]);
  useEffect(() => {
    const y = tapa === 'POP' ? kohdat.get(key) : undefined;
    if (y !== undefined) {
      // Sivun osat latautuvat vaiheittain: yritetään, kunnes sivu on tarpeeksi pitkä, enintään kaksi sekuntia.
      let n = 0;
      let id = 0;
      const vie = () => {
        window.scrollTo({ top: y, left: 0, behavior: 'instant' as ScrollBehavior });
        if (Math.abs(window.scrollY - y) > 4 && n < 40) { n += 1; id = window.setTimeout(vie, 50); }
      };
      vie();
      return () => window.clearTimeout(id);
    }
    if (!hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash, key, tapa]);
  return null;
}

function LocaleSync() { useLocale(); return null; }

const PREFIXES = ['', '/fi', '/de', '/ja', '/es', '/br', '/cn', '/kr', '/fr', '/it', '/nl', '/sv'];
const PAGES: { path: string; element: React.ReactNode }[] = [
  { path: '/', element: <Home /> },
  { path: '/bars', element: <Bars /> },
  // Kaupunkisivut 11.9.2026 (GSC: kaupunkihaut jäivät /bars-listaan sijoille 28–54).
  { path: '/city/:slug', element: <CityPage /> },
  { path: '/ice-bars', element: <IceBars /> },
  { path: '/apres-ski', element: <ApresSki /> },
  { path: '/cocktails', element: <Cocktails /> },
  { path: '/craft-beer', element: <CraftBeer /> },
  { path: '/drinking-culture', element: <DrinkingCulture /> },
  { path: '/about', element: <About /> },
  { path: '/privacy', element: <PrivacyPolicy /> },
  { path: '/terms', element: <Terms /> },
  { path: '/cookie-policy', element: <CookiePolicy /> },
];
const ROUTES: { path: string; element: React.ReactNode }[] = [];
for (const p of PAGES) {
  for (const prefix of PREFIXES) {
    const full = prefix === '' ? p.path : (p.path === '/' ? prefix : `${prefix}${p.path}`);
    ROUTES.push({ path: full, element: p.element });
  }
}
// Catch-all — unknown URLs get the shared network 404 instead of a blank
// page. Not looped through PREFIXES: "*" already matches every locale.
ROUTES.push({ path: '*', element: <NotFound /> });

function AppLayout() {
  return (
    <div className="min-h-screen">
      <ScrollToTop />
      <OsioonVieritys />
      <LocaleAutoRedirect />
      <LocaleSync />
      <Navbar />
      <KuvaajaProvider>
        <MainOrDiv>
          <Suspense fallback={<div className="min-h-screen" />}>
            <Routes>
              {ROUTES.map(({ path, element }) => <Route key={path} path={path} element={element} />)}
            </Routes>
          </Suspense>
        </MainOrDiv>
      </KuvaajaProvider>
      <Footer />
      <Evastelippu asetukset={EVASTEET} />
      <NewsletterPopup />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
      {/* Sovelluskortti tulee vasta, kun kävijä on lukenut sivua, ei heti. */}
      <AppPromoNudge />
    </BrowserRouter>
  );
}
