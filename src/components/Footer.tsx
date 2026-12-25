import { useTranslation } from 'react-i18next';
import JobNetworkBanner from '../shared/JobNetworkBanner';
import SharedFooter from '../shared/Footer';
import { useLocale } from '../i18n/useLocale';

/**
 * Verkoston yhteinen alaosa (src/shared/Footer.tsx). Sen tekstit ovat valmiina 12 kielellä, joten sivusto antaa vain omat sivunsa.
 * Maksettu Network-ilmoitus (10.9.2026) näkyy sen yläpuolella vain, kun sellainen on myyty, muuten kohta on tyhjä.
 */
const SIVUT = [
  { key: 'bars', href: '/bars' },
  { key: 'iceBars', href: '/ice-bars' },
  { key: 'apresSki', href: '/apres-ski' },
  { key: 'cocktails', href: '/cocktails' },
  { key: 'craftBeer', href: '/craft-beer' },
  { key: 'drinkingCulture', href: '/drinking-culture' },
] as const;

export default function Footer() {
  const { t } = useTranslation('nav');
  const { t: tp } = useTranslation('pages');
  const { to } = useLocale();
  return (
    <>
      <JobNetworkBanner siteId="laplandbars" />
      <SharedFooter pillarLinks={[...SIVUT.map((s) => ({ name: t(`links.${s.key}`), href: to(s.href) })), { name: tp('about.h1'), href: to('/about') }]} />
    </>
  );
}
