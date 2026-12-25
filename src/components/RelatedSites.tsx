import { useTranslation } from 'react-i18next';
import { useLocale } from '../i18n/useLocale';
import type { KuvaNimi } from '../data/kuvat';
import { sisterHref } from '../lib/sisterHref';
import Kuva from './Kuva';
import { Nuoli, OsionOtsikko, taustat, type Vari } from './evOsat';

/**
 * Kolme sisarsivuston korttia lukijan kielellä (sisterHref). Kuva on oma valokuva aiheesta. Paikkakunnan sivu antaa omat linkkinsä,
 * joissa on saman paikkakunnan ravintolat ja yöelämä.
 */
export type Sisarlinkki = { anchor: string; desc: string; href: string };

const KUVA: Record<string, KuvaNimi> = {
  'laplandnightlife.com': 'tikkabaari',
  'laplanddining.com': 'ravintola',
  'laplandvisit.com': 'saariselka-yo',
};
const isanta = (href: string) => { try { return new URL(href).hostname.replace(/^www\./, ''); } catch { return href; } };

export default function RelatedSites({ links, yla = 'jaa', ala = 'jaa' }: { links?: Sisarlinkki[]; yla?: Vari; ala?: Vari }) {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  const oletus = (t('home.related.links', { returnObjects: true }) as Sisarlinkki[]) || [];
  const rivit = links ?? oletus.map((l) => ({ ...l, href: sisterHref(l.href, locale) }));
  if (!rivit.length) return null;
  return (
    <section className="ev-osio" style={taustat(yla, ala)}>
      <div className="ev-sisus">
        <OsionOtsikko otsikko={t('home.related.title')} />
        <div className="ev-kortit ev-kortit--3 ev-kortit--rivit">
          {rivit.map((l) => {
            const host = isanta(l.href);
            const kuva = KUVA[host];
            return (
              <a key={l.href} href={l.href} target="_blank" rel="noopener" className="ev-kortti">
                {kuva && <div className="ev-kortti-kuva"><Kuva nimi={kuva} sizes="(min-width: 1024px) 470px, (min-width: 640px) 50vw, 120px" /></div>}
                <div className="ev-kortti-sisus">
                  <h3>{l.anchor}</h3>
                  <p className="ev-kortti-teksti">{l.desc}</p>
                  <span className="ev-linkki" translate="no">{host}<Nuoli suunta="ulos" /></span>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
