import { trackAffiliateClick } from '../lib/analytics';
import { GYG_WORKER_LANG } from '../lib/gyg';
import { useLocale } from '../i18n/useLocale';
import type { Locale } from '../i18n/config';

/**
 * GetYourGuide SEARCH-link CTA for genuinely bookable bar / beer / cocktail /
 * pub-crawl experiences where we have NOT pinned a single verified product path.
 *
 * Reitittää Workerin kautta 2026-08-03 alkaen:
 *   https://go.laplandvibes.com/go/activities?sid=<sid>&language=<koodi>&q=<haku>
 * Worker rakentaa GYG:n /s?q=-haun, injektoi partner_id+cmp:n JA kääntää
 * `language`-koodin kielipolkuprefiksiksi (ainoa lokalisointi jota GYG
 * kunnioittaa — raaka ?language= on GYG:llä no-op, ja vanha getyourguide.de-
 * domain-taulu jätti muut kielet englanniksi). Suora GYG-linkitys menettäisi
 * lisäksi D1-klikkilokin. Aiempi kommentti "Worker collapses GYG slugs" oli
 * curl-bot-fallback-artefakti, ei totta.
 *
 * We pass a SPECIFIC query (e.g. "Rovaniemi brewery tour", "Levi bar crawl"),
 * never a generic one. Required affiliate <a> attributes (LV spec):
 * target="_blank" rel="sponsored nofollow noopener" — NO `noreferrer`.
 *
 * Only use this where the thing is actually a GYG-bookable guided experience
 * (brewery tour, tasting, cocktail class, pub crawl) — NOT for a walk-in pub,
 * a museum, or transport.
 */

export function gygSearchLink(query: string, sid: string, lang: Locale = 'en'): string {
  const params = new URLSearchParams({ sid });
  const gygLang = GYG_WORKER_LANG[lang];
  if (gygLang) params.set('language', gygLang);
  params.set('q', query);
  return `https://go.laplandvibes.com/go/activities?${params.toString()}`;
}

interface GygSearchCtaProps {
  /** Tarkka GetYourGuide-haku, esimerkiksi "Rovaniemi brewery tour". Ei koskaan pelkkä paikannimi. */
  query: string;
  /** Mittauksen tunniste, esimerkiksi 'bars_exp_rovaniemi'. */
  sid: string;
  children: React.ReactNode;
  className?: string;
}

export default function GygSearchCta({ query, sid, children, className }: GygSearchCtaProps) {
  const { locale } = useLocale();
  const href = gygSearchLink(query, sid, locale);
  return (
    <a href={href} target="_blank" rel="sponsored nofollow noopener" onClick={() => trackAffiliateClick('getyourguide', `gyg_search:${sid}`, href)} className={className}>
      {children}
    </a>
  );
}
