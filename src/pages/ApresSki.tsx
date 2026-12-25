import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { bars } from '../data/bars';
import { barsForCity, regionFor } from '../data/barCities';
import { LUETTU, aukiolo, pitkaPaiva, tanaan } from '../data/aukiolot';
import type { KuvaNimi } from '../data/kuvat';
import { onJuhlapyha } from '../lib/juhlapyhat';
import { withReferral } from '../lib/withReferral';
import { useLocale } from '../i18n/useLocale';
import PageSeo, { pillarBreadcrumb } from '../components/PageSeo';
import AffiliateCTA from '../components/AffiliateCTA';
import Kuva from '../components/Kuva';
import KuvienTekijat from '../components/KuvienTekijat';
import Newsletter from '../components/Newsletter';
import PageHero from '../components/PageHero';
import { Nuoli, TekstiJaNuoli } from '../components/evOsat';

/** Hiihtokeskukset ja niiden after ski -paikat. Majoitushaku on yksi paikannimi, koska kumppanin haku ei tunne muotoa "X, Lapland". */
const KESKUKSET: { city: string; slug: string; haku: string; sid: string; vihje: string; paikat: string[] }[] = [
  { city: 'Levi', slug: 'levi', haku: 'Levi, Finland', sid: 'apres_stay_levi', vihje: 'Levi', paikat: ['Hullu Poro Areena', 'Bar Ihku', 'Bar Alakerta', 'Pub Hölmölä'] },
  { city: 'Ylläs', slug: 'yllas', haku: 'Äkäslompolo, Finland', sid: 'apres_stay_yllas', vihje: 'Yllas', paikat: ['Selvä Pyy', 'Pirtukellari Night Club'] },
  { city: 'Pyhä', slug: 'pyha', haku: 'Pyhä, Finland', sid: 'apres_stay_pyha', vihje: 'Pyha', paikat: ['Hanki Baari Pyhä', 'Mesta', 'Pyhä Dreams Wine Bar', 'CAMP Kitchen & Bar PYHÄ', 'Restaurant Huttuhippu', 'Sport Bar Pyhä'] },
  { city: 'Luosto', slug: 'luosto', haku: 'Luosto, Finland', sid: 'apres_stay_luosto', vihje: 'Luosto', paikat: ['Rumpu Bar (Rumpubaari)', 'Nightclub Karhu'] },
  { city: 'Salla', slug: 'salla', haku: 'Salla, Finland', sid: 'apres_stay_salla', vihje: 'Salla', paikat: ['Keloravintola', 'Papana Pupi'] },
  { city: 'Saariselkä', slug: 'saariselka', haku: 'Saariselkä, Finland', sid: 'apres_stay_saariselka', vihje: 'Saariselka', paikat: ['Restaurant Pirtti'] },
  { city: 'Ruka', slug: 'ruka', haku: 'Ruka, Finland', sid: 'apres_stay_ruka', vihje: 'Ruka', paikat: ['Bar Ihku Ruka', 'Ravintola Zone', 'Restaurant Colorado Ruka', 'Hanki Baari', 'Rinneravintola Piste', 'Lobby Bar Scandic Rukahovi'] },
  { city: 'Iso-Syöte', slug: 'iso-syote', haku: 'Syöte, Finland', sid: 'apres_stay_isosyote', vihje: 'IsoSyote', paikat: ['Pärjä Ski Bistro', 'TunturiPUB'] },
];
const BAARI = new Map(bars.map((b) => [b.name, b]));
const KOHTA: Record<string, string> = { levi: '50% 45%', yllas: '58% 60%', pyha: '40% 15%', luosto: '46% 55%', salla: '55% 74%', saariselka: '62% 40%', ruka: '38% 50%', 'iso-syote': '22% 100%' };
const ankkuri = (city: string) => city.toLowerCase().replace(/[^a-z]/g, '');

type Kohta = { title: string; body: string };

function Paikka({ nimi, campaign }: { nimi: string; campaign: string }) {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  const a = aukiolo(nimi, locale);
  const bar = BAARI.get(nimi);
  const auki = a?.rivit.filter((r) => r.aika) ?? [];
  return (
    <li>
      <h3 translate="no">
        {bar?.website ? <a href={withReferral(bar.website, campaign)} target="_blank" rel="nofollow noopener"><TekstiJaNuoli teksti={nimi} suunta="ulos" /></a> : nimi}
      </h3>
      <p className="lb-luokka">{t(`apresSki.venues.${nimi}.type`)}</p>
      <p>{t(`apresSki.venues.${nimi}.desc`)}</p>
      {auki.length > 0 && (
        <div className="lb-ski-ajat">
          {auki.map((r) => <span key={r.paivat ?? 'k'}>{r.paivat ?? t('ui.everyDay')} <b>{r.aika}</b></span>)}
          {onJuhlapyha(tanaan()) && <span className="lb-pyha">{t('ui.holiday')}</span>}
        </div>
      )}
    </li>
  );
}

export default function ApresSki() {
  const { t } = useTranslation('pages');
  const { to, locale } = useLocale();
  const pilarit = (t('apresSki.pillars', { returnObjects: true }) as Kohta[]) || [];
  return (
    <>
      <PageSeo
        titleKey="apresSki.title"
        descriptionKey="apresSki.description"
        path="/apres-ski"
        jsonLd={[
          pillarBreadcrumb('Après-Ski', '/apres-ski'),
          {
            '@type': 'ItemList',
            name: t('apresSki.hero.title'),
            numberOfItems: KESKUKSET.reduce((n, r) => n + r.paikat.length, 0),
            itemListElement: KESKUKSET.flatMap((r) => r.paikat.map((v) => ({
              '@type': 'ListItem', name: v,
              item: { '@type': 'BarOrPub', name: v, address: { '@type': 'PostalAddress', addressLocality: r.city, addressCountry: 'FI' } },
            }))).map((x, i) => ({ ...x, position: i + 1 })),
          },
        ]}
      />
      <div className="lb-sivu">
        <PageHero kuva="afterski" kohta="50% 60%" otsikko={t('apresSki.hero.title')} johdanto={t('apresSki.hero.sub')}>
          <nav aria-label={t('home.heroCities.listLabel')}>
            <ul className="lb-ankkurit">
              {KESKUKSET.map((k) => <li key={k.slug}><a href={`#${ankkuri(k.city)}`}>{t(`cities.${k.slug}.name`)}</a></li>)}
            </ul>
          </nav>
        </PageHero>

        <div className="ev-sisus" style={{ paddingTop: 12 }}>
          <div className="lb-faktat lb-faktat--3">
            {pilarit.map((p) => (
              <div key={p.title}>
                <h2 className="lb-fakta-ots">{p.title}</h2>
                <p>{p.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="ev-sisus" style={{ paddingBlock: 'calc(var(--ev-vali) / 2)' }}>
          {KESKUKSET.map((k, i) => {
            const nimi = t(`cities.${k.slug}.name`);
            const alue = regionFor(k.city);
            return (
              <section key={k.slug} id={ankkuri(k.city)} className={`lb-kuvateksti lb-kyla${i % 2 ? ' lb-kuvateksti--oikea' : ''}`}>
                <div className="lb-kt-kuva"><Kuva nimi={k.slug as KuvaNimi} sizes="(min-width: 1024px) 700px, 100vw" kohta={KOHTA[k.slug]} /></div>
                <div className="lb-teksti">
                  {alue && <span className="lb-alue" translate="no" style={{ marginBottom: 10 }}>{alue}</span>}
                  <h2>{nimi}</h2>
                  <ul className="lb-ski-baarit">
                    {k.paikat.map((v) => <Paikka key={v} nimi={v} campaign={`bars_apres_${k.slug.replace(/-/g, '_')}`} />)}
                  </ul>
                  <p>{t(`apresSki.stayHints.${k.vihje}`)}</p>
                  <div className="lb-teko">
                    <Link to={to(`/city/${k.slug}`)} className="ev-nappi">{t('cities.shared.countLabel', { count: barsForCity(k.city).length, at: t(`cities.${k.slug}.at`) })}<Nuoli /></Link>
                    <AffiliateCTA partner="hotels" sid={k.sid} destination={k.haku} className="ev-nappi ev-nappi--toinen">{t('bars.stayBand.cta', { city: nimi })}<Nuoli suunta="ulos" /></AffiliateCTA>
                  </div>
                </div>
              </section>
            );
          })}
          <p className="lb-pieni" style={{ marginTop: 22, maxWidth: '90ch' }}>{t('apresSki.notFound')}</p>
        </div>

        <div className="ev-sisus">
          <div className="lb-paneeli lb-teksti">
            <h2>{t('apresSki.cta.title')}</h2>
            <p>{t('apresSki.cta.sub')}</p>
            <div className="lb-teko"><Link to={to('/bars')} className="ev-nappi ev-nappi--teko">{t('apresSki.cta.btn')}<Nuoli /></Link></div>
          </div>
        </div>
        <div style={{ height: 'calc(var(--ev-vali) / 2)' }} />
        <KuvienTekijat kumppanit lisa={[t('ui.serving'), t('ui.hoursRead', { date: pitkaPaiva(LUETTU, locale) })]} />
      </div>
      <Newsletter />
    </>
  );
}
