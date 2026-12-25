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
 * Baarin tiedot verkoston paikkakortin mallilla (SAANNOT 107): luokka, nimi, arvio, kuvaus, rivit Auki, Osoite ja Kierros, alimpana linkit.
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
          <dd><b>{a.kiinni}</b></dd>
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

/** Rivit ja linkit. `campaign` on utm_campaign-etuliite, esimerkiksi bars_directory tai bars_city_rovaniemi. */
export function BaarinRivit({ bar, campaign }: { bar: Bar; campaign: string }) {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  const avain = `bars.venues.${bar.name}`;
  const menu = menuFor(bar);
  const osoite = bar.addressLine ? pickLocalised(bar.addressLine, locale) : bar.address;
  const kartta = findRating(bar.name)?.mapsUri
    ?? (bar.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${bar.name}, ${bar.address}`)}` : null);
  const kierros = bar.tour?.gygProductPath
    ? { href: gygDeepLink(bar.tour.gygProductPath, bar.tour.sid, locale), rel: 'sponsored nofollow noopener', teksti: t('bars.checkBook') }
    : bar.tour?.directBookingUrl
      ? { href: withReferral(bar.tour.directBookingUrl, `${campaign}_tour`), rel: 'nofollow noopener', teksti: t(`${avain}.tour.directLabel`, { defaultValue: t('bars.bookDirect') }) }
      : null;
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
        {bar.tour && (
          <div>
            <dt>{t('ui.tour')}</dt>
            <dd>{t(`${avain}.tour.label`)}<small>{t(`${avain}.tour.schedule`)}</small></dd>
          </div>
        )}
      </dl>
      <div className="lb-linkit">
        {menu && (
          <a href={withReferral(menu.url, `${campaign}_menu`)} target="_blank" rel="nofollow noopener">
            {menu.kind === 'pdf' ? t('bars.venueMenuPdf') : t('bars.venueMenu')}<Nuoli suunta="ulos" />
          </a>
        )}
        {kartta && <a href={kartta} target="_blank" rel="nofollow noopener">{t('bars.venueMap')}<Nuoli suunta="ulos" /></a>}
        {kierros && <a className="ev-nappi ev-nappi--teko" href={kierros.href} target="_blank" rel={kierros.rel}>{kierros.teksti}</a>}
        {bar.website && (
          <a className="ev-nappi ev-nappi--toinen" href={withReferral(bar.website, campaign)} target="_blank" rel="nofollow noopener">{t('bars.venueWebsite')}<Nuoli suunta="ulos" /></a>
        )}
      </div>
    </div>
  );
}

/** `luokka` antaa kortin leveyden rivillä (paikkakunnan sivu täyttää vajaat rivit). */
export default function Baarikortti({ bar, campaign, kaupunki = false, luokka = '' }: { bar: Bar; campaign: string; kaupunki?: boolean; luokka?: string }) {
  const { t } = useTranslation('pages');
  const tyyppi = t(`bars.venues.${bar.name}.type`);
  return (
    <article className={`ev-kortti lb-paikka${venuePhoto(bar.name) ? '' : ' lb-kuvaton'}${luokka ? ` ${luokka}` : ''}`}>
      <BaarinKuva nimi={bar.name} />
      <div className="ev-kortti-sisus">
        <div className="lb-paikka-a">
          <p className="lb-luokka">{kaupunki ? `${tyyppi}, ${bar.city}` : tyyppi}</p>
          <h3 translate="no">{bar.name}</h3>
          <Tahdet nimi={bar.name} />
          <p className="lb-kuvaus">{t(`bars.venues.${bar.name}.description`)}</p>
        </div>
        <BaarinRivit bar={bar} campaign={campaign} />
      </div>
    </article>
  );
}
