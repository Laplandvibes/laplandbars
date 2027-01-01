import { Link } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { useLocale } from '../i18n/useLocale';
import { sisterHref } from '../lib/sisterHref';
import PageSeo from '../components/PageSeo';
import KuvienTekijat from '../components/KuvienTekijat';
import Newsletter from '../components/Newsletter';
import PageHero from '../components/PageHero';
import { Nuoli, OsionOtsikko } from '../components/evOsat';
import { KYLAT } from '../components/heroKylat/data';
import { LUETTU, pitkaPaiva } from '../data/aukiolot';
import { useArviot } from '../lib/arviot';
import { arviotLuettu } from '../components/VenueRating';

export default function About() {
  const { t } = useTranslation('pages');
  const arviot = useArviot();
  const { to, locale } = useLocale();
  return (
    <>
      <PageSeo titleKey="about.title" descriptionKey="about.description" path="/about" />
      <div className="lb-sivu">
        <PageHero kuva="vesa" kohta="22% 40%" otsikko={t('about.h1')} johdanto={t('about.body.0')} />
        <div className="ev-sisus" style={{ paddingTop: 12 }}>
          <div className="lb-paneeli lb-teksti">
            <p>{t('about.body.1')}</p>
            <p>{t('about.body.4')}</p>
            <p>{t('about.body.5')}</p>
            {/* Olio eikä taulukko: tekstin merkki on <1>, ja taulukossa ensimmäinen osa olisi <0>. */}
            <p><Trans i18nKey="about.body.2" ns="pages" components={{ 1: <a href={sisterHref('https://laplandvibes.com', locale)}>LaplandVibes</a> }} /></p>
            <p><Trans i18nKey="about.body.3" ns="pages" components={{ 1: <a href="mailto:info@laplandvibes.com">info@laplandvibes.com</a> }} /></p>
            <div className="lb-teko">
              <Link to={to('/bars')} className="ev-nappi ev-nappi--teko">{(t('cities.shared.allBars') as string).replace(/\s*→\s*$/, '')}<Nuoli /></Link>
            </div>
          </div>
        </div>
        <section className="ev-osio">
          <div className="ev-sisus">
            <OsionOtsikko otsikko={t('home.heroCities.listLabel')} />
            <div className="lb-paneeli">
              <ul className="lb-rivilista lb-rivilista--kolme">
                {KYLAT.map((k) => (
                  <li key={k.slug}>
                    <Link to={to(`/city/${k.slug}`)}>
                      <b>{t(`cities.${k.slug}.name`)}</b>
                      <span>{t(`bars.cityVibes.${k.city.replace(/[äå]/g, 'a').replace(/ö/g, 'o')}`)}</span>
                      <Nuoli />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
        <KuvienTekijat lisa={[t('ui.serving'), t('ui.hoursRead', { date: pitkaPaiva(LUETTU, locale) }), t('ui.ratingsRead', { date: arviotLuettu(arviot, locale) })]} />
      </div>
      <Newsletter />
    </>
  );
}
