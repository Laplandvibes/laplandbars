import { useTranslation } from 'react-i18next';
import { useLocale } from '../i18n/useLocale';
import SharedNotFound from '../shared/NotFound';

/** Verkoston yhteinen 404-sivu vaaleana. landmark={false}, koska sivun <main> tulee App.tsx:stä. */
export default function NotFound() {
  const { t } = useTranslation('nav');
  const { locale, to } = useLocale();
  return (
    <div className="lb-404">
      <SharedNotFound
        landmark={false}
        variant="light"
        lang={locale}
        siteName="LaplandBars"
        homeHref={to('/')}
        links={[
          { href: to('/bars'), label: t('links.bars') },
          { href: to('/ice-bars'), label: t('links.iceBars') },
          { href: to('/apres-ski'), label: t('links.apresSki') },
        ]}
      />
    </div>
  );
}
