import { Fragment, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { menuFor, pickLocalised, type Bar } from '../data/bars';
import { aukiolo, tanaan } from '../data/aukiolot';
import { onJuhlapyha } from '../lib/juhlapyhat';
import { useLocale } from '../i18n/useLocale';
import { gygDeepLink } from '../lib/gyg';
import { venuePhoto } from '../lib/venueImage';
import { withReferral } from '../lib/withReferral';
import { BaarinKuva } from './Kuva';
import { arvioTeksti, findRating } from './VenueRating';
import { Nuoli } from './evOsat';

/**
 * Baarin tiedot verkoston paikkakortin mallilla (SAANNOT 107): luokka, nimi, arvio, kuvaus, rivit Auki ja Osoite, alimpana linkit. Kierros ja sen hinta ovat kuvauksessa.
 * Sama sisältö kolmella pinnalla: kortti paikkakunnan sivulla ja etusivulla, avattava rivi sivulla /bars ja rivi after ski -sivulla.
 * Aukioloaika tulee vain datasta aukiolot.ts, jossa jokaisella rivillä on lähde. Hintoja ja arvioituja aikoja ei näytetä.
 */

/** Aukiolo riveinä: päivät ja aika omissa palstoissaan (SAANNOT 107, 114). */
export function Ajat({ nimi }: { nimi: string }): ReactNode {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  const a = aukiolo(nimi, locale);
  if (!a) return null;
  const kiinniRivit = a.rivit.filter((r) => !r.aika).length;
  const rivit = kiinniRivit > 1 ? a.rivit.filter((r) => r.aika) : a.rivit;
  return (
    <>
      <div>
        <dt>{t('ui.open')}</dt>
        <dd className="lb-ajat">
          {rivit.map((r) => (
            <Fragment key={r.paivat ?? 'kaikki'}>
              <span>{r.paivat ?? t('ui.everyDay')}</span>
              <b>{r.aika ?? t('ui.closed')}</b>
            </Fragment>
          ))}
          {a.asti && <small>{t('ui.until', { date: a.asti })}</small>}
          {onJuhlapyha(tanaan()) && <small className="lb-pyha">{t('ui.holiday')}</small>}
        </dd>
      </div>
      {a.kiinni && (
        <div>
          <dt>{t('ui.closed')}</dt>
          <dd><b className="lb-rivittyy">{a.kiinni}</b></dd>
        </div>
      )}
    </>
  );
}

/** Googlen tähdet ja arvostelujen määrä, linkkinä Googlen karttaan. Lukupäivä on sivun lopussa (ui.ratingsRead). */
function Tahdet({ nimi }: { nimi: string }) {
  const { locale } = useLocale();
  const r = findRating(nimi);
  if (!r) return null;
  const x = arvioTeksti(r, locale);
  const sisus = (
    <>
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z" /></svg>
      <b>{x.arvio}</b>
      <span>Google ({x.maara})</span>
    </>
  );
  return r.mapsUri
    ? <a className="lb-tahdet" href={r.mapsUri} target="_blank" rel="noopener" aria-label={x.teksti} title={x.teksti}>{sisus}</a>
    : <p className="lb-tahdet" title={x.teksti}>{sisus}</p>;
}

/** Linkit baarin omalle sivulle, ruokalistaan ja karttaan. `campaign` on utm_campaign-etuliite, esimerkiksi bars_city_rovaniemi. */
function Linkit({ bar, campaign, tiivis = false }: { bar: Bar; campaign: string; tiivis?: boolean }) {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  const menu = tiivis ? null : menuFor(bar);
  const kartta = findRating(bar.name)?.mapsUri
    ?? (bar.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${bar.name}, ${bar.address}`)}` : null);
  const kierros = bar.tour?.gygProductPath
    ? { href: gygDeepLink(bar.tour.gygProductPath, bar.tour.sid, locale), rel: 'sponsored nofollow noopener', teksti: t('bars.checkBook') }
    : bar.tour?.directBookingUrl && !tiivis
      ? { href: withReferral(bar.tour.directBookingUrl, `${campaign}_tour`), rel: 'nofollow noopener', teksti: t(`bars.venues.${bar.name}.tour.directLabel`, { defaultValue: t('bars.bookDirect') }) }
      : null;
  return (
    <div className={tiivis ? 'lb-linkit lb-linkit--tiivis' : 'lb-linkit'}>
      {/* Etusivun kortissa on yksi linkkirivi: kumppanin varaussivu tai baarin oma sivu, ja kartta. */}
      {kierros && <a className={tiivis ? undefined : 'ev-nappi ev-nappi--teko'} href={kierros.href} target="_blank" rel={kierros.rel}>{kierros.teksti}{tiivis && <Nuoli suunta="ulos" />}</a>}
      {bar.website && !(tiivis && kierros) && (
        <a className={tiivis ? undefined : 'ev-nappi ev-nappi--toinen'} href={withReferral(bar.website, campaign)} target="_blank" rel="nofollow noopener">{t('bars.venueWebsite')}<Nuoli suunta="ulos" /></a>
      )}
      {menu && (
        <a href={withReferral(menu.url, `${campaign}_menu`)} target="_blank" rel="nofollow noopener">
          {t('bars.venueMenu')}<Nuoli suunta="ulos" />
        </a>
      )}
      {kartta && <a href={kartta} target="_blank" rel="nofollow noopener">{t('bars.venueMap')}<Nuoli suunta="ulos" /></a>}
    </div>
  );
}

/** Rivit Auki, Suljettu ja Osoite sekä linkit. */
export function BaarinRivit({ bar, campaign }: { bar: Bar; campaign: string }) {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  const osoite = bar.addressLine ? pickLocalised(bar.addressLine, locale) : bar.address;
  return (
    <div className="lb-paikka-b">
      <dl className="lb-tiedot">
        <Ajat nimi={bar.name} />
        {osoite && (
          <div>
            <dt>{t('ui.address')}</dt>
            <dd translate="no">{osoite}</dd>
          </div>
        )}
      </dl>
      <Linkit bar={bar} campaign={campaign} />
    </div>
  );
}

/** Kaksi ensimmäistä virkettä: missä baari on ja mitä siellä on. Loput ovat paikkakunnan sivulla. */
const alku = (s: string) => {
  // Piste päättää virkkeen vain ennen väliä: saksan 1.700 ja klo 17.00 eivät katkaise tekstiä.
  const v = s.match(/.+?(?:[.!?]+(?=\s|$)|[。！？]+|$)\s*/g) ?? [s];
  return v.slice(0, 2).join('').trim();
};

/** `tiivis` on etusivun poiminta: lyhyt kuvaus ja linkit ilman rivejä, jotta kortit ovat tasaisia. */
export default function Baarikortti({ bar, campaign, kaupunki = false, tiivis = false }: { bar: Bar; campaign: string; kaupunki?: boolean; tiivis?: boolean }) {
  const { t } = useTranslation('pages');
  const tyyppi = t(`bars.venues.${bar.name}.type`);
  const kuvaus = t(`bars.venues.${bar.name}.description`) as string;
  return (
    <article className={`ev-kortti lb-paikka${venuePhoto(bar.name) ? '' : ' lb-kuvaton'}`}>
      <BaarinKuva nimi={bar.name} />
      <div className="ev-kortti-sisus">
        <div className="lb-paikka-a">
          <p className="lb-luokka">{kaupunki ? `${tyyppi}, ${bar.city}` : tyyppi}</p>
          <h3 translate="no">{bar.name}</h3>
          <Tahdet nimi={bar.name} />
          <p className="lb-kuvaus">{tiivis ? alku(kuvaus) : kuvaus}</p>
        </div>
        {tiivis ? <Linkit bar={bar} campaign={campaign} tiivis /> : <BaarinRivit bar={bar} campaign={campaign} />}
      </div>
    </article>
  );
}
