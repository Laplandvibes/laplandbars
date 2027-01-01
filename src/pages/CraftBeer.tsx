import { useTranslation } from 'react-i18next';
import { bars } from '../data/bars';
import { withReferral } from '../lib/withReferral';
import PageSeo, { articleSchema, pillarBreadcrumb } from '../components/PageSeo';
import AffiliateCTA from '../components/AffiliateCTA';
import { Ajat } from '../components/Baarikortti';
import GygSearchCta from '../components/GygSearchCta';
import { BaarinKuva } from '../components/Kuva';
import KuvienTekijat from '../components/KuvienTekijat';
import Newsletter from '../components/Newsletter';
import PageHero from '../components/PageHero';
import Panimoretket from '../components/Panimoretket';
import { useArviot } from '../lib/arviot';
import { findRating } from '../components/VenueRating';
import { Nuoli, OsionOtsikko } from '../components/evOsat';

type Panimo = { name: string; location: string; description: string };
type Olut = { name: string; brewery: string; abv?: string; desc: string };

/** Tornion Panimo ei ole baariluettelossa, joten sen osoitteet ovat tässä (tornionpanimo.fi, kartta on haku nimellä). */
const LISA: Record<string, { sivu?: string; kartta?: string }> = {
  'Tornion Panimo': { sivu: 'https://tornionpanimo.fi/', kartta: 'https://www.google.com/maps/search/?api=1&query=Tornion%20Panimo%2C%20Tornio' },
};
/** "Lapland Brewery · Rovaniemi" → "Lapland Brewery, Rovaniemi" (SAANNOT 21: ei välipisteitä). */
const paikka = (s: string) => s.replace(/\s*·\s*/g, ', ');

export default function CraftBeer() {
  const { t } = useTranslation('pages');
  const arviot = useArviot();
  const panimot = (t('craftBeer.breweries', { returnObjects: true }) as Panimo[]) || [];
  const oluet = (t('craftBeer.realBeers.items', { returnObjects: true }) as Olut[]) || [];
  return (
    <>
      <PageSeo titleKey="craftBeer.title" descriptionKey="craftBeer.description" path="/craft-beer" jsonLd={[pillarBreadcrumb('Craft Beer', '/craft-beer'), articleSchema(t('craftBeer.hero.title'), t('craftBeer.description'), '/craft-beer')]} />
      <div className="lb-sivu">
        <PageHero kuva="oluet" kohta="50% 62%" otsikko={t('craftBeer.hero.title')} johdanto={t('craftBeer.hero.sub')} />

        <div className="ev-sisus" style={{ paddingTop: 12 }}>
          <div className="lb-paikkarivit">
            {panimot.map((p) => {
              const bar = bars.find((b) => b.name === p.name);
              const sivu = bar?.website ?? LISA[p.name]?.sivu;
              const kartta = findRating(arviot, p.name)?.mapsUri ?? LISA[p.name]?.kartta;
              const kierros = bar?.tour?.directBookingUrl;
              return (
                <article key={p.name} className="ev-kortti lb-paikka">
                  <BaarinKuva nimi={p.name} />
                  <div className="ev-kortti-sisus">
                    <div className="lb-paikka-a">
                      <p className="lb-luokka">{p.location}</p>
                      <h3 translate="no">{p.name}</h3>
                      <p className="lb-kuvaus">{p.description}</p>
                    </div>
                    <div className="lb-paikka-b">
                      {bar && (
                        <dl className="lb-tiedot">
                          <Ajat nimi={bar.name} />
                          <div><dt>{t('ui.address')}</dt><dd translate="no">{bar.address}</dd></div>
                        </dl>
                      )}
                      <div className="lb-linkit">
                        {kierros && <a className="ev-nappi ev-nappi--teko" href={withReferral(kierros, 'bars_craft_beer_tour')} target="_blank" rel="nofollow noopener">{t(`bars.venues.${p.name}.tour.directLabel`)}</a>}
                        {sivu && <a className="ev-nappi ev-nappi--toinen" href={withReferral(sivu, 'bars_craft_beer')} target="_blank" rel="nofollow noopener">{t('iceBars.venueWebsite')}<Nuoli suunta="ulos" /></a>}
                        {kartta && <a href={kartta} target="_blank" rel="nofollow noopener">{t('bars.venueMap')}<Nuoli suunta="ulos" /></a>}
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
            <OsionOtsikko otsikko={t('craftBeer.realBeers.title')} johdanto={t('craftBeer.realBeers.sub')} />
            <dl className="lb-faktat lb-faktat--3">
              {oluet.map((o) => (
                <div key={o.name}>
                  <dt translate="no">{o.name}<small>{paikka(o.brewery)}</small></dt>
                  <dd>{o.desc}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="ev-osio">
          <div className="ev-sisus">
            <OsionOtsikko otsikko={t('craftBeer.tours.title')} johdanto={t('craftBeer.tours.sub')}>
              <GygSearchCta query="Rovaniemi brewery tour tasting" sid="craftbeer_gyg_search_rovaniemi" className="ev-nappi ev-nappi--toinen">{t('craftBeer.tours.fallback')}<Nuoli suunta="ulos" /></GygSearchCta>
            </OsionOtsikko>
            <Panimoretket />
          </div>
        </section>

        <div className="ev-sisus">
          <div className="lb-paneeli lb-teksti">
            <h3>{t('craftBeer.stay.title')}</h3>
            <p>{t('craftBeer.stay.body')}</p>
            <div className="lb-teko">
              <AffiliateCTA partner="hotels" sid="craftbeer_stay_rovaniemi" destination="Rovaniemi, Finland" className="ev-nappi">{t('cities.rovaniemi.hotelCta')}<Nuoli suunta="ulos" /></AffiliateCTA>
              <AffiliateCTA partner="hotels" sid="craftbeer_stay_tornio" destination="Tornio, Finland" className="ev-nappi ev-nappi--toinen">{t('craftBeer.stay.ctaTornio')}<Nuoli suunta="ulos" /></AffiliateCTA>
            </div>
          </div>
        </div>
        <div style={{ height: 'calc(var(--ev-vali) / 2)' }} />
        <KuvienTekijat kumppanit />
      </div>
      <Newsletter />
    </>
  );
}
