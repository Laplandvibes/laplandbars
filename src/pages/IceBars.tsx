import { useTranslation } from 'react-i18next';
import { iceBars, menuFor } from '../data/bars';
import { JAABAARIT, hinta, kellovali, paivavali } from '../data/aukiolot';
import { useLocale } from '../i18n/useLocale';
import { gygDeepLink } from '../lib/gyg';
import { withReferral } from '../lib/withReferral';
import PageSeo, { articleSchema, pillarBreadcrumb } from '../components/PageSeo';
import AffiliateCTA from '../components/AffiliateCTA';
import Kuva, { BaarinKuva } from '../components/Kuva';
import type { KuvaNimi } from '../data/kuvat';
import KuvienTekijat from '../components/KuvienTekijat';
import Newsletter from '../components/Newsletter';
import PageHero from '../components/PageHero';
import { Nuoli, OsionOtsikko } from '../components/evOsat';

type Kohta = { title: string; body: string };

/** Paikat, joiden kuva on vapaasta lähteestä eikä paikan omalta sivulta. */
const KUVA: Record<string, KuvaNimi | undefined> = { 'SnowVillage IceBar': 'lumikyla', 'SnowCastle Ice Bar': 'kemi-jaabaari' };

/** "Snowman World Ice Bar" → "Snowman World": yläosan pikalinkki kortille. */
const paikka = (nimi: string) => nimi.replace(/\s*Ice\s?Bar$/i, '');
const ankkuri = (nimi: string) => paikka(nimi).toLowerCase().replace(/[^a-z]+/g, '-');

/** Jääbaarit: ensin neljä vastausta (lämpötila, kesto, juomat, kausi), sitten kolme paikkaa samassa järjestyksessä samoilla riveillä. */
export default function IceBars() {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  const johdanto = (t('iceBars.intro', { returnObjects: true }) as string[]) || [];
  const odota = (t('iceBars.expect.items', { returnObjects: true }) as Kohta[]) || [];
  return (
    <>
      <PageSeo titleKey="iceBars.title" descriptionKey="iceBars.description" path="/ice-bars" jsonLd={[pillarBreadcrumb('Ice Bars', '/ice-bars'), articleSchema(t('iceBars.hero.title'), t('iceBars.description'), '/ice-bars')]} />
      <div className="lb-sivu">
        <PageHero kuva="jaabaari" kohta="50% 12%" otsikko={t('iceBars.hero.title')} johdanto={t('iceBars.hero.sub')}>
          <ul className="lb-ankkurit" translate="no">
            {iceBars.map((b) => <li key={b.name}><a href={`#${ankkuri(b.name)}`}>{t(`iceBars.venues.${b.name}.short`, { defaultValue: paikka(b.name) })}</a></li>)}
          </ul>
        </PageHero>

        <div className="ev-sisus" style={{ paddingTop: 12 }}>
          <div className="ev-kortit ev-kortit--3 lb-paikat">
            {iceBars.map((b) => {
              const x = JAABAARIT[b.name];
              const kuva = KUVA[b.name];
              const menu = menuFor(b);
              return (
                <article key={b.name} id={ankkuri(b.name)} className="ev-kortti lb-paikka">
                  {kuva
                    ? <div className="ev-kortti-kuva"><Kuva nimi={kuva} sizes="(min-width: 1024px) 470px, (min-width: 640px) 50vw, 100vw" /></div>
                    : <BaarinKuva nimi={b.name} />}
                  <div className="ev-kortti-sisus">
                    <div className="lb-paikka-a">
                      <p className="lb-luokka" translate="no">{b.location}</p>
                      <h3 translate="no">{t(`iceBars.venues.${b.name}.name`, { defaultValue: b.name })}</h3>
                      <p className="lb-kuvaus">{t(`iceBars.venues.${b.name}.description`)}</p>
                    </div>
                    <div className="lb-paikka-b">
                      <dl className="lb-tiedot">
                        <div><dt>{t('ui.season')}</dt><dd><b>{x.alku && x.loppu ? paivavali(x.alku, x.loppu, locale) : t('ui.allYear')}</b></dd></div>
                        {x.aika && <div><dt>{t('ui.open')}</dt><dd className="lb-ajat"><span>{t('ui.everyDay')}</span><b>{kellovali(x.aika, locale)}</b></dd></div>}
                        {x.lippu && <div><dt>{t('ui.ticket')}</dt><dd><b>{hinta(x.lippu, locale)}</b>{x.lapsi && <small>{t('ui.child')} {hinta(x.lapsi, locale)}</small>}</dd></div>}
                        {x.asteet && <div><dt>{t('ui.temperature')}</dt><dd><b>{`−${Math.abs(x.asteet)}\u00a0°C`}</b></dd></div>}
                      </dl>
                      <div className="lb-linkit">
                        {b.visitGygProductPath && (
                          <a className="ev-nappi ev-nappi--teko" href={gygDeepLink(b.visitGygProductPath, b.visitSid, locale)} target="_blank" rel="sponsored nofollow noopener">{t('iceBars.bookCta')}<Nuoli suunta="ulos" /></a>
                        )}
                        {b.website && (
                          <a className="ev-nappi ev-nappi--toinen" href={withReferral(b.website, 'bars_ice_bars')} target="_blank" rel="nofollow noopener">{t('iceBars.venueWebsite')}<Nuoli suunta="ulos" /></a>
                        )}
                        <AffiliateCTA partner="hotels" sid={b.staySid} destination={b.stayQuery}>{t('iceBars.stayCta')}<Nuoli suunta="ulos" /></AffiliateCTA>
                        {menu && <a href={withReferral(menu.url, 'bars_menu_ice_bars')} target="_blank" rel="nofollow noopener">{t('bars.venueMenu')}<Nuoli suunta="ulos" /></a>}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <section className="ev-osio">
          <div className="ev-sisus">
            <OsionOtsikko otsikko={t('iceBars.expect.title')} />
            <dl className="lb-faktat lb-faktat--4">
              {odota.map((o) => <div key={o.title}><dt>{o.title}</dt><dd>{o.body}</dd></div>)}
            </dl>
          </div>
        </section>

        <div className="ev-sisus lb-pino">
          <div className="lb-paneeli lb-teksti">{johdanto.map((p) => <p key={p}>{p}</p>)}</div>
          <div className="lb-kuvateksti">
            <div className="lb-kt-kuva"><Kuva nimi="lumikyla2" sizes="(min-width: 1024px) 700px, 100vw" /></div>
            <div className="lb-teksti">
              <h3>{t('iceBars.band.title')}</h3>
              <p>{t('iceBars.band.body')}</p>
              <div className="lb-teko">
                <AffiliateCTA partner="hotels" sid="icebar_band_levi" destination="Levi, Finland" className="ev-nappi ev-nappi--teko">{t('cities.levi.hotelCta')}<Nuoli suunta="ulos" /></AffiliateCTA>
                <AffiliateCTA partner="hotels" sid="icebar_band_lainio" destination="Äkäslompolo, Finland" className="ev-nappi ev-nappi--toinen">{t('cities.yllas.hotelCta')}<Nuoli suunta="ulos" /></AffiliateCTA>
              </div>
            </div>
          </div>
        </div>
        <div style={{ height: 'calc(var(--ev-vali) / 2)' }} />
        <KuvienTekijat kumppanit lisa={[t('iceBars.verifiedNote')]} />
      </div>
      <Newsletter />
    </>
  );
}
