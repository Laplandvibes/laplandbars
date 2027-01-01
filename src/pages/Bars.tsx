import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { bars, cities } from '../data/bars';
import { regionFor, slugForCity } from '../data/barCities';
import { LUETTU, pitkaPaiva } from '../data/aukiolot';
import { useArviot } from '../lib/arviot';
import { barItemList } from '../lib/barSchema';
import { useLocale } from '../i18n/useLocale';
import PageSeo, { articleSchema, pillarBreadcrumb } from '../components/PageSeo';
import AffiliateCTA from '../components/AffiliateCTA';
import { BaarinRivit } from '../components/Baarikortti';
import GygSearchCta from '../components/GygSearchCta';
import { PaikanKuva } from '../components/Kuva';
import KuvienTekijat from '../components/KuvienTekijat';
import Newsletter from '../components/Newsletter';
import PageHero from '../components/PageHero';
import RelatedSites from '../components/RelatedSites';
import { Nuoli, OsionOtsikko } from '../components/evOsat';

/** Kuvaustekstin avain: Ylläs → Yllas, Iso-Syöte → Iso-Syote. */
const vibe = (city: string) => city.replace(/[äå]/g, 'a').replace(/ö/g, 'o');
/** Avatut rivit muistetaan, kunnes sivu ladataan uudelleen: Takaisin-nappi palauttaa luettelon sellaisena kuin se oli (SAANNOT 135). */
const avatut = new Set<string>();
/** Osoitteen ankkuri /bars#levi säilyy, koska muut sivut ja vanhat linkit käyttävät sitä. */
const ankkuri = (city: string) => city.toLowerCase().replace(/[^a-z]/g, '');

/**
 * Kaikki 86 baaria paikkakunnittain. Paikkakunta on yksi paneeli: kuva paikkakunnan omasta baarista, lyhyt
 * kuvaus, linkit ja baarit avattavina riveinä.
 * Rivin alla ovat samat tiedot kuin paikkakunnan sivun kortissa (BaarinRivit).
 */
export default function Bars() {
  const { t } = useTranslation('pages');
  const { locale, to } = useLocale();
  const arviot = useArviot();
  const paikat = cities.map((city) => {
    const slug = slugForCity(city);
    return { city, slug, nimi: slug ? t(`cities.${slug}.name`) : city, lista: bars.filter((b) => b.city === city) };
  });

  return (
    <>
      <PageSeo
        titleKey="bars.title"
        descriptionKey="bars.description"
        path="/bars"
        jsonLd={[
          pillarBreadcrumb('Bars', '/bars'),
          articleSchema(t('bars.hero.title'), t('bars.description'), '/bars'),
          barItemList(t('bars.hero.title'), bars, arviot),
        ]}
      />
      <div className="lb-sivu">
        <PageHero kuva="baarit" kohta="50% 60%" otsikko={t('bars.hero.title')} johdanto={t('bars.hero.sub')}>
          <nav aria-label={t('bars.cityNav.label')}>
            <ul className="lb-ankkurit">
              {paikat.map((p) => <li key={p.city}><a href={`#${ankkuri(p.city)}`}>{p.nimi}</a></li>)}
            </ul>
          </nav>
        </PageHero>

        <div className="ev-sisus" style={{ paddingTop: 12 }}>
          {paikat.map((p) => (
            <section key={p.city} id={ankkuri(p.city)} className="ev-paneeli lb-kyla">
              <div className="lb-kyla-yla">
                <div className="lb-kyla-kuva"><PaikanKuva city={p.city} sizes="(min-width: 1536px) 655px, (min-width: 1024px) 45vw, 100vw" /></div>
                <div className="lb-kyla-teksti">
                  {regionFor(p.city) && <span className="lb-alue" translate="no">{regionFor(p.city)}</span>}
                  <h2>{p.nimi}</h2>
                  <p>{t(`bars.cityVibes.${vibe(p.city)}`)}</p>
                  <div className="lb-teko">
                    {p.slug && (
                      <Link to={to(`/city/${p.slug}`)} className="ev-nappi">
                        {t(`cities.${p.slug}.barsCta`)}<Nuoli />
                      </Link>
                    )}
                    <AffiliateCTA partner="hotels" sid={`bars_city_stay_${ankkuri(p.city)}`} destination={`${{ 'Ylläs': 'Äkäslompolo', 'Iso-Syöte': 'Syöte' }[p.city as string] ?? p.city}, Finland`} className="ev-nappi ev-nappi--toinen">
                      {t(`cities.${p.slug}.hotelCta`)}<Nuoli suunta="ulos" />
                    </AffiliateCTA>
                  </div>
                </div>
              </div>
              <ul className="lb-baarilista">
                {p.lista.map((b) => (
                  <li key={b.name}>
                    <details open={avatut.has(b.name)} onToggle={(e) => { if (e.currentTarget.open) avatut.add(b.name); else avatut.delete(b.name); }}>
                      <summary>
                        <div><b translate="no">{b.name}</b><span>{t(`bars.venues.${b.name}.type`)}</span></div>
                        <i aria-hidden="true" />
                      </summary>
                      <div>
                        <p className="lb-kuvaus">{t(`bars.venues.${b.name}.description`)}</p>
                        <BaarinRivit bar={b} campaign="bars_directory" />
                      </div>
                    </details>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <section className="ev-osio">
          <div className="ev-sisus">
            <OsionOtsikko otsikko={t('experiences.barCrawl.sectionTitle')} />
            <div className="lb-kaksi lb-kaksi--tasan">
              {([['rovaniemi', 'Rovaniemi brewery bar tour'], ['levi', 'Levi apres ski bar experience']] as const).map(([k, haku]) => (
                <div key={k} className="lb-paneeli lb-teksti">
                  <h3>{t(`experiences.barCrawl.${k}.title`)}</h3>
                  <p>{t(`experiences.barCrawl.${k}.body`)}</p>
                  <div className="lb-teko">
                    <GygSearchCta query={haku} sid={`bars_exp_${k}`} className="ev-nappi ev-nappi--teko">{t(`experiences.barCrawl.${k}.cta`)}<Nuoli suunta="ulos" /></GygSearchCta>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <RelatedSites />
        <KuvienTekijat kumppanit lisa={[t('ui.serving'), t('ui.hoursRead', { date: pitkaPaiva(LUETTU, locale) }), t('bars.disclaimer')]} />
      </div>
      <Newsletter />
    </>
  );
}
