import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getFeaturedBars } from '../data/bars';
import { barsForCity } from '../data/barCities';
import { LUETTU, pitkaPaiva } from '../data/aukiolot';
import { useArviot } from '../lib/arviot';
import { arviotLuettu } from '../components/VenueRating';
import { AD_SLOTS } from '../data/adSlots';
import type { KuvaNimi } from '../data/kuvat';
import { useLocale } from '../i18n/useLocale';
import HomeAdSlots, { MainPartnerBanner } from '../shared/HomeAdSlots';
import PageSeo from '../components/PageSeo';
import AffiliateCTA from '../components/AffiliateCTA';
import { AppPromoHero } from '../components/AppPromo';
import Baarikortti from '../components/Baarikortti';
import HeroKylat from '../components/heroKylat/HeroKylat';
import { KYLAT } from '../components/heroKylat/data';
import Kuva, { PaikanKuva } from '../components/Kuva';
import KuvienTekijat from '../components/KuvienTekijat';
import Newsletter from '../components/Newsletter';
import PitkaLista from '../components/PitkaLista';
import RelatedSites from '../components/RelatedSites';
import { Nuoli, OsionOtsikko, taustat } from '../components/evOsat';

/** Kolme tapaa viettää iltaa: jokaisella oma valokuva ja oma sivu. */
const TAVAT: { kuva: KuvaNimi; to: string; kohta?: string }[] = [
  { kuva: 'lumikyla2', to: '/ice-bars', kohta: '76% 50%' },
  { kuva: 'afterski', to: '/apres-ski' },
  { kuva: 'livemusiikki', to: '/bars' },
];

const MAJOITUS = [
  { key: 'rovaniemi', haku: 'Rovaniemi, Finland' },
  { key: 'levi', haku: 'Levi, Finland' },
  { key: 'yllas', haku: 'Äkäslompolo, Finland' },
  { key: 'saariselka', haku: 'Saariselkä, Finland' },
] as const;

/** Vastauksen alla on linkki sivulle, jossa asiasta kerrotaan lisää (Vesa 7.7.2026). Avaimet ovat nav.links. */
const REITIT = { bars: '/bars', iceBars: '/ice-bars', apresSki: '/apres-ski', cocktails: '/cocktails', craftBeer: '/craft-beer', drinkingCulture: '/drinking-culture' } as const;
const UKK_LINKIT: (keyof typeof REITIT)[][] = [['iceBars'], ['apresSki'], ['drinkingCulture'], ['bars'], ['cocktails', 'craftBeer'], ['drinkingCulture']];

type Kortti = { title: string; desc: string };
type Kysymys = { q: string; a: string };

/** Poiminnat: kahdeksan täyttää kaksi riviä. Mukana on jääbaari, jonka kortissa on GetYourGuide-linkki kuten ennen uutta ilmettä. */
const POIMINNAT = getFeaturedBars().slice(0, 8);
/** Pääkumppanin banneri näkyy vain myytynä: tyhjää mainospaikkaa ei näytetä kävijälle. HomeAdSlots on tyhjänä jo itse piilossa. */
const PAAKUMPPANI = AD_SLOTS.mainPartner ?? AD_SLOTS.sponsors?.[0] ?? null;

export default function Home() {
  const { t } = useTranslation('pages');
  const arviot = useArviot();
  const { t: tNav } = useTranslation('nav');
  const { to, locale } = useLocale();
  const tavat = (t('home.categories.cards', { returnObjects: true }) as Kortti[]) || [];
  const kysymykset = (t('home.faq.items', { returnObjects: true }) as Kysymys[]) || [];

  return (
    <>
      <PageSeo
        titleKey="home.title"
        descriptionKey="home.description"
        path="/"
        jsonLd={[
          { '@type': 'WebPage', name: t('home.hero.title'), url: 'https://laplandbars.com/', description: t('home.description') },
          { '@type': 'FAQPage', mainEntity: kysymykset.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
        ]}
      />
      <HeroKylat />

      {PAAKUMPPANI && <MainPartnerBanner config={AD_SLOTS} locale={locale} surface="light" />}

      <section className="ev-osio" style={taustat('jaa', 'lumi')}>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={t('home.featured.title')} johdanto={t('home.featured.sub')}>
            <Link to={to('/bars')} className="ev-nappi ev-nappi--toinen" data-umami-event="hero_cities_kaikki">{t('home.featured.viewAll')}<Nuoli /></Link>
          </OsionOtsikko>
          <PitkaLista avain="etusivu-poiminnat" className="ev-kortit lb-paikat lb-paikat--tiivis">
            {POIMINNAT.map((bar) => <Baarikortti key={bar.name} bar={bar} campaign="home_featured" kaupunki tiivis />)}
          </PitkaLista>
        </div>
      </section>

      <HomeAdSlots config={AD_SLOTS} locale={locale} surface="light" wide />

      <section className="ev-osio" style={taustat('lumi', 'jaa')}>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={t('home.categories.title')} />
          <div className="ev-kortit ev-kortit--3 ev-kortit--rivit">
            {TAVAT.map((k, i) => (
              <Link key={k.to} to={to(k.to)} className="ev-kortti" data-umami-event={k.to === '/ice-bars' ? 'hero_cities_jaabaarit' : undefined}>
                <div className="ev-kortti-kuva"><Kuva nimi={k.kuva} kohta={k.kohta} sizes="(min-width: 1024px) 470px, (min-width: 640px) 50vw, 120px" /></div>
                <div className="ev-kortti-sisus">
                  <h3>{tavat[i]?.title}</h3>
                  <p className="ev-kortti-teksti">{tavat[i]?.desc}</p>
                </div>
              </Link>
            ))}
          </div>
          <div className="lb-sovellus" style={{ marginTop: 'calc(var(--ev-vali) / 2)' }}><AppPromoHero /></div>
        </div>
      </section>

      <section className="ev-osio" style={taustat('jaa', 'lumi')}>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={t('home.destinations.title')} />
          <ul className="lb-laatat">
            {KYLAT.map((k) => (
              <li key={k.slug}>
                <Link to={to(`/city/${k.slug}`)} className="ev-kortti">
                  <div className="ev-kortti-kuva"><PaikanKuva city={k.city} sizes="(min-width: 1024px) 470px, 33vw" etusivu /></div>
                  <div className="ev-kortti-sisus">
                    <h3>{t(`cities.${k.slug}.name`)}</h3>
                    <p>{t('cities.shared.countShort', { count: barsForCity(k.city).length })}</p>
                    <p className="lb-vain-iso">{t(`cities.${k.slug}.tagline`)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ev-osio" style={taustat('lumi', 'jaa')}>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={t('home.stayBand.title')} johdanto={t('home.stayBand.sub')} />
          <div className="lb-paneeli">
            <ul className="lb-rivilista lb-rivilista--kaksi">
              {MAJOITUS.map((m) => (
                <li key={m.key}>
                  <AffiliateCTA partner="hotels" sid={`home_stay_${m.key}`} destination={m.haku}>
                    <b>{t(`cities.${m.key}.hotelCta`)}</b>
                    <span>{t(`home.stayBand.subs.${m.key}`)}</span>
                    <Nuoli suunta="ulos" />
                  </AffiliateCTA>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="ev-osio" style={taustat('jaa', 'lumi')}>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={t('home.faq.title')} />
          <div className="lb-ukk">
            {kysymykset.map((f, i) => (
              <details key={f.q}>
                <summary><span>{f.q}</span><i aria-hidden="true" /></summary>
                <div>
                  <p>{f.a}</p>
                  <div className="lb-ukk-linkit">
                    {(UKK_LINKIT[i] ?? []).map((k) => <Link key={k} to={to(REITIT[k])}>{tNav(`links.${k}`)}<Nuoli /></Link>)}
                  </div>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <RelatedSites yla="lumi" ala="jaa" />
      <KuvienTekijat
        etusivu
        kumppanit
        lisa={[t('ui.serving'), t('ui.hoursRead', { date: pitkaPaiva(LUETTU, locale) }), t('ui.ratingsRead', { date: arviotLuettu(arviot, locale) })]}
      />
      <Newsletter />
    </>
  );
}
