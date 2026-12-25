import Breadcrumbs from '../shared/Breadcrumbs';
import { useLocale } from '../i18n/useLocale';
import { useTranslation } from 'react-i18next';
import { BAR_CITIES } from '../data/barCities';

/** Murupolku alasivun yläosassa otsikon yläpuolella (PageHero). Piiloutuu itse etusivulla ja tuntemattomilla reiteillä. */
export default function PageBreadcrumb() {
  const { t } = useTranslation('nav');
  const { locale, to } = useLocale();
  const { t: tp, i18n } = useTranslation('pages');
  const labelMap: Record<string, string> = {
    '/bars': t('links.bars'),
    '/ice-bars': t('links.iceBars'),
    '/apres-ski': t('links.apresSki'),
    '/cocktails': t('links.cocktails'),
    '/craft-beer': t('links.craftBeer'),
    '/drinking-culture': t('links.drinkingCulture'),
    '/about': tp('about.h1'),
  };
  // Kaupunkisivut: nimi kaupungin omasta lohkosta, EN-nimi jos käännös puuttuu.
  for (const c of BAR_CITIES) {
    labelMap[`/city/${c.slug}`] = i18n.exists(`pages:cities.${c.slug}.name`) ? (tp(`cities.${c.slug}.name`) as string) : c.name;
  }
  return (
    <Breadcrumbs
      lang={locale}
      to={to}
      labelMap={labelMap}
      className="text-[#334155]"
      accentClassName="hover:text-[#002F6C]"
      containerClassName="p-0"
    />
  );
}
