import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { ReactNode } from 'react';
import type { KuvaNimi } from '../data/kuvat';
import { useLocale } from '../i18n/useLocale';
import PageSeo, { articleSchema, pillarBreadcrumb } from '../components/PageSeo';
import AffiliateCTA from '../components/AffiliateCTA';
import Kuva from '../components/Kuva';
import KuvienTekijat from '../components/KuvienTekijat';
import Newsletter from '../components/Newsletter';
import PageHero from '../components/PageHero';
import { Nuoli } from '../components/evOsat';

/**
 * Juomakulttuuri: Lapin Kulta, lonkero, kalsarikännit ja sauna. Väkeviä juomia ja niiden merkkejä ei esitellä (Hero 25.12.2026), eikä
 * hintoja näytetä ilman lähdettä.
 */
function Luku({ kuva, kohta, otsikko, kappaleet, oikea, children }: { kuva?: KuvaNimi; kohta?: string; otsikko: string; kappaleet: string[]; oikea?: boolean; children?: ReactNode }) {
  const teksti = (
    <div className="lb-teksti">
      <h2>{otsikko}</h2>
      {kappaleet.map((p) => <p key={p}>{p}</p>)}
      {children}
    </div>
  );
  if (!kuva) return <section className="lb-paneeli">{teksti}</section>;
  return (
    <section className={`lb-kuvateksti${oikea ? ' lb-kuvateksti--oikea' : ''}`}>
      <div className="lb-kt-kuva"><Kuva nimi={kuva} kohta={kohta} sizes="(min-width: 1024px) 700px, 100vw" /></div>
      {teksti}
    </section>
  );
}

export default function DrinkingCulture() {
  const { t } = useTranslation('pages');
  const { to } = useLocale();
  const lista = (k: string) => (t(k, { returnObjects: true }) as string[]) || [];
  return (
    <>
      <PageSeo titleKey="drinkingCulture.title" descriptionKey="drinkingCulture.description" path="/drinking-culture" jsonLd={[pillarBreadcrumb('Drinking Culture', '/drinking-culture'), articleSchema(t('drinkingCulture.hero.title'), t('drinkingCulture.description'), '/drinking-culture')]} />
      <div className="lb-sivu">
        <PageHero kuva="kieltolaki" kohta="58% 60%" otsikko={t('drinkingCulture.hero.title')} johdanto={t('drinkingCulture.hero.sub')} />
        <div className="ev-sisus lb-pino" style={{ paddingTop: 12 }}>
          <div className="lb-paneeli lb-teksti">{lista('drinkingCulture.intro').map((p) => <p key={p}>{p}</p>)}</div>
          <Luku kuva="lapinkulta" kohta="50% 57%" otsikko={t('drinkingCulture.lapinKulta.title')} kappaleet={lista('drinkingCulture.lapinKulta.body')}>
            <h3>{t('drinkingCulture.lapinKulta.otherLabel')}</h3>
            <p>{t('drinkingCulture.lapinKulta.other')}</p>
          </Luku>
          <Luku otsikko={t('drinkingCulture.lonkero.title')} kappaleet={lista('drinkingCulture.lonkero.body')} />
          <Luku kuva="kotiilta" oikea otsikko={t('drinkingCulture.kalsarikannit.title')} kappaleet={lista('drinkingCulture.kalsarikannit.body')}>
            <h3>{t('drinkingCulture.kalsarikannit.rulesTitle')}</h3>
            <ol className="lb-pallot">{lista('drinkingCulture.kalsarikannit.rules').map((r) => <li key={r}>{r.replace(/^\d+[.、．]\s*/, '')}</li>)}</ol>
            <p>{t('drinkingCulture.kalsarikannit.book')}</p>
          </Luku>
          <Luku kuva="sauna" otsikko={t('drinkingCulture.sauna.title')} kappaleet={lista('drinkingCulture.sauna.body')} />
          <div className="lb-paneeli lb-teksti">
            <h2>{t('drinkingCulture.cta.title')}</h2>
            <p>{t('drinkingCulture.cta.sub')}</p>
            <div className="lb-teko">
              <Link to={to('/bars')} className="ev-nappi ev-nappi--teko">{t('drinkingCulture.cta.btnExplore')}<Nuoli /></Link>
              <AffiliateCTA partner="hotels" sid="drinking_culture_stay_lapland" destination="Lapland, Finland" className="ev-nappi ev-nappi--toinen">{t('drinkingCulture.cta.btnStay')}<Nuoli suunta="ulos" /></AffiliateCTA>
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
