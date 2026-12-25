import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BAR_CITIES, SISTER_CITY_URLS, barsForCity, cityBySlug, regionFor } from '../data/barCities';
import { ARVIOT_LUETTU, LUETTU, pitkaPaiva } from '../data/aukiolot';
import type { KuvaNimi } from '../data/kuvat';
import { localePrefix } from '../i18n/config';
import { useLocale } from '../i18n/useLocale';
import { barItemList } from '../lib/barSchema';
import { sisterHref } from '../lib/sisterHref';
import { venuePhoto } from '../lib/venueImage';
import PageSeo from '../components/PageSeo';
import AffiliateCTA from '../components/AffiliateCTA';
import Baarikortti from '../components/Baarikortti';
import Kuva from '../components/Kuva';
import KuvienTekijat from '../components/KuvienTekijat';
import Newsletter from '../components/Newsletter';
import PageHero from '../components/PageHero';
import PitkaLista from '../components/PitkaLista';
import RelatedSites, { type Sisarlinkki } from '../components/RelatedSites';
import { Nuoli, OsionOtsikko } from '../components/evOsat';
import NotFound from './NotFound';

const ORIGIN = 'https://laplandbars.com';
/** Yläkuvan rajaus paikkakunnittain: aihe näkyy sekä puhelimen nauhassa että tietokoneen kortissa. */
const KOHTA: Record<string, string> = { rovaniemi: '50% 45%', levi: '50% 45%', yllas: '55% 60%', saariselka: '62% 40%', ruka: '38% 50%', pyha: '40% 18%', luosto: '46% 55%', salla: '55% 72%', 'iso-syote': '22% 100%' };

/** Vajaan rivin kortit täyttävät rivin (SAANNOT 40, 73): kolmen rivillä yksi jää koko leveyteen, kaksi puoliksi. Kahden rivillä yksi koko leveyteen. */
const leveys = (i: number, n: number) => {
  const yli = n % 3;
  const iso = yli === 1 && i === n - 1 ? 'lb-k6' : yli === 2 && i >= n - 2 ? 'lb-k3' : 'lb-k2';
  return n % 2 === 1 && i === n - 1 ? `${iso} lb-t2` : iso;
};

/**
 * Yhden paikkakunnan baarit (/city/{slug}). Kortit, luvut ja osoitteet tulevat samasta datasta kuin /bars. Kuvalliset kortit ovat ensin ja
 * kuvattomat omilla riveillään, jotta rivin kortit ovat tasaisia. Tuntematon osoite saa verkoston 404-sivun.
 */
export default function CityPage() {
  const { t } = useTranslation('pages');
  const { locale, to } = useLocale();
  const { slug } = useParams<{ slug: string }>();
  const city = cityBySlug(slug);
  if (!city) return <NotFound />;

  const lista = barsForCity(city.city);
  const kuvalla = lista.filter((b) => venuePhoto(b.name));
  const ilman = lista.filter((b) => !venuePhoto(b.name));
  const avain = `cities.${city.slug}`;
  const nimi = t(`${avain}.name`) as string;
  const at = t(`${avain}.at`) as string;
  const path = `/city/${city.slug}`;
  const prefix = localePrefix(locale);
  const alue = regionFor(city.city);
  const raaka = t(`${avain}.know`, { returnObjects: true });
  const tieda = Array.isArray(raaka) ? (raaka as string[]) : [];
  const muut = BAR_CITIES.filter((c) => c.slug !== city.slug);

  // Sisarsivuston saman paikkakunnan sivu vain, kun se on olemassa (barCities.ts sisters).
  const sisaret = [
    city.sisters.dining && { anchor: t('cities.shared.eatHere', { name: nimi, at }), desc: t('home.related.links.1.desc'), href: SISTER_CITY_URLS.dining(city.slug, prefix) },
    city.sisters.nightlife && { anchor: t('cities.shared.nightlifeHere', { name: nimi, at }), desc: t('home.related.links.0.desc'), href: SISTER_CITY_URLS.nightlife(city.slug, prefix) },
    { anchor: t('home.related.links.2.anchor'), desc: t('home.related.links.2.desc'), href: sisterHref('https://laplandvisit.com', locale) },
  ].filter(Boolean) as Sisarlinkki[];
  // Aina kolme korttia: jos paikkakunnan omaa sivua ei ole, tilalla on sisarsivuston etusivu.
  if (!city.sisters.dining) sisaret.unshift({ anchor: t('home.related.links.1.anchor'), desc: t('home.related.links.1.desc'), href: sisterHref('https://laplanddining.com', locale) });
  if (!city.sisters.nightlife) sisaret.splice(1, 0, { anchor: t('home.related.links.0.anchor'), desc: t('home.related.links.0.desc'), href: sisterHref('https://laplandnightlife.com', locale) });

  return (
    <>
      <PageSeo
        title={t(`${avain}.title`)}
        description={t(`${avain}.description`)}
        path={path}
        jsonLd={[
          { '@type': 'BreadcrumbList', itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Bars', item: `${ORIGIN}/bars/` },
            { '@type': 'ListItem', position: 3, name: city.name, item: `${ORIGIN}${path}/` },
          ] },
          barItemList(t(`${avain}.h1`), lista),
        ]}
      />
      <div className="lb-sivu">
        <PageHero kuva={city.slug as KuvaNimi} kohta={KOHTA[city.slug]} otsikko={t(`${avain}.h1`)} johdanto={t(`${avain}.tagline`)}>
          {alue && <span className="lb-alue" translate="no">{alue}</span>}
        </PageHero>

        <div className="ev-sisus" style={{ paddingTop: 12 }}>
          <div className="lb-kaksi">
            <div className="lb-paneeli lb-teksti">
              <p>{t(`${avain}.intro`)}</p>
              {tieda.length > 0 && <ul className="lb-pallot">{tieda.map((x) => <li key={x}>{x}</li>)}</ul>}
            </div>
            <div className="lb-paneeli lb-teksti">
              <h2>{t('cities.shared.stayHeadline', { name: nimi, at })}</h2>
              <p>{t('cities.shared.stayLead')}</p>
              <div className="lb-teko">
                <AffiliateCTA partner="hotels" sid={`city_${city.slug}_stay`} destination={city.stayQuery} className="ev-nappi ev-nappi--teko">
                  {t('cities.shared.stayCta', { name: nimi, at })}<Nuoli suunta="ulos" />
                </AffiliateCTA>
              </div>
            </div>
          </div>
        </div>

        <section className="ev-osio">
          <div className="ev-sisus">
            <OsionOtsikko otsikko={t('cities.shared.countLabel', { count: lista.length, name: nimi, at })} johdanto={t('ui.serving')} />
            <PitkaLista avain={`kyla-${city.slug}`} className="ev-kortit lb-paikat lb-paikat--6">
              {[kuvalla, ilman].flatMap((r) => r.map((b, i) => <Baarikortti key={b.name} bar={b} campaign={`bars_city_${city.slug}`} luokka={leveys(i, r.length)} />))}
            </PitkaLista>
          </div>
        </section>

        <section className="ev-osio">
          <div className="ev-sisus">
            <OsionOtsikko otsikko={t('cities.shared.otherCities')}>
              <Link to={to('/bars')} className="ev-nappi ev-nappi--toinen">{(t('cities.shared.allBars') as string).replace(/\s*→\s*$/, '')}<Nuoli /></Link>
            </OsionOtsikko>
            <ul className="lb-laatat lb-laatat--4">
              {muut.map((c) => (
                <li key={c.slug}>
                  <Link to={to(`/city/${c.slug}`)} className="ev-kortti">
                    <div className="ev-kortti-kuva"><Kuva nimi={c.slug as KuvaNimi} sizes="(min-width: 1024px) 350px, 50vw" /></div>
                    <div className="ev-kortti-sisus">
                      <h3>{t(`cities.${c.slug}.name`)}</h3>
                      <p>{t('cities.shared.countLabel', { count: barsForCity(c.city).length, at: t(`cities.${c.slug}.at`) })}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <RelatedSites links={sisaret} />
        <KuvienTekijat kumppanit lisa={[t('ui.hoursRead', { date: pitkaPaiva(LUETTU, locale) }), t('ui.ratingsRead', { date: pitkaPaiva(ARVIOT_LUETTU, locale) }), t('cities.shared.hoursNote')]} />
      </div>
      <Newsletter />
    </>
  );
}
