import { useTranslation } from 'react-i18next';
import type { KuvaNimi } from '../data/kuvat';
import PageSeo, { articleSchema, pillarBreadcrumb } from '../components/PageSeo';
import AffiliateCTA from '../components/AffiliateCTA';
import GygSearchCta from '../components/GygSearchCta';
import Kuva from '../components/Kuva';
import KuvienTekijat from '../components/KuvienTekijat';
import Newsletter from '../components/Newsletter';
import PageHero from '../components/PageHero';
import { Nuoli, OsionOtsikko } from '../components/evOsat';

/** Kuvassa on drinkin oma aihe: hilla, revontulten värinen drinkki ja puolukka. */
const KUVAT: { nimi: KuvaNimi; kohta?: string }[] = [{ nimi: 'hilla', kohta: '38% 40%' }, { nimi: 'revontulidrinkki', kohta: '50% 38%' }, { nimi: 'puolukka' }];
const MAJOITUS = [
  { slug: 'rovaniemi', haku: 'Rovaniemi, Finland' },
  { slug: 'levi', haku: 'Levi, Finland' },
  { slug: 'saariselka', haku: 'Saariselkä, Finland' },
] as const;
type Drinkki = { name: string; ingredients: string; description: string; season: string };
type Aine = { name: string; note: string };

export default function Cocktails() {
  const { t } = useTranslation('pages');
  const drinkit = (t('cocktails.cocktails', { returnObjects: true }) as Drinkki[]) || [];
  const aineet = (t('cocktails.ingredients', { returnObjects: true }) as Aine[]) || [];
  return (
    <>
      <PageSeo titleKey="cocktails.title" descriptionKey="cocktails.description" path="/cocktails" jsonLd={[pillarBreadcrumb('Cocktails', '/cocktails'), articleSchema(t('cocktails.hero.title'), t('cocktails.description'), '/cocktails')]} />
      <div className="lb-sivu">
        <PageHero kuva="cocktailit" kohta="55% 60%" otsikko={t('cocktails.hero.title')} johdanto={t('cocktails.hero.sub')} />

        <div className="ev-sisus lb-pino" style={{ paddingTop: 12 }}>
          {drinkit.map((d, i) => (
            <section key={d.name} className={`lb-kuvateksti${i % 2 ? ' lb-kuvateksti--oikea' : ''}`}>
              <div className="lb-kt-kuva"><Kuva nimi={KUVAT[i].nimi} kohta={KUVAT[i].kohta} sizes="(min-width: 1024px) 700px, 100vw" /></div>
              <div className="lb-teksti">
                <h2>{d.name}</h2>
                <p>{d.description}</p>
                <ul className="lb-pallot"><li>{d.ingredients}</li><li>{d.season}</li></ul>
              </div>
            </section>
          ))}
        </div>

        <section className="ev-osio">
          <div className="ev-sisus">
            <OsionOtsikko otsikko={t('cocktails.ingredientsTitle')} johdanto={t('cocktails.ingredientsSub')} />
            <dl className="lb-faktat lb-faktat--3">
              {aineet.map((a) => <div key={a.name}><dt>{a.name}</dt><dd>{a.note}</dd></div>)}
            </dl>
          </div>
        </section>

        <div className="ev-sisus">
          <div className="lb-kaksi lb-kaksi--tasan">
            <div className="lb-paneeli lb-teksti">
              <h2>{t('experiences.cocktail.title')}</h2>
              <p>{t('experiences.cocktail.body')}</p>
              <div className="lb-teko">
                <GygSearchCta query="Rovaniemi cocktail tasting experience" sid="cocktails_exp_lapland" className="ev-nappi ev-nappi--teko">{t('experiences.cocktail.cta')}<Nuoli suunta="ulos" /></GygSearchCta>
              </div>
            </div>
            <div className="lb-paneeli lb-teksti">
              <h3>{t('cocktails.stayBand.title')}</h3>
              <p>{t('cocktails.stayBand.sub')}</p>
              <ul className="lb-rivilista">
                {MAJOITUS.map((m) => (
                  <li key={m.slug}>
                    <AffiliateCTA partner="hotels" sid={`cocktails_stay_${m.slug}`} destination={m.haku}><b>{t('bars.stayBand.cta', { city: t(`cities.${m.slug}.name`) })}</b><Nuoli suunta="ulos" /></AffiliateCTA>
                  </li>
                ))}
              </ul>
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
