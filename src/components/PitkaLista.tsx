import { Children, useState, type ReactNode } from 'react';
import { useLocale } from '../i18n/useLocale';
import type { Locale } from '../i18n/config';

const KAIKKI: Record<Locale, string> = {
  en: 'Show all {n}', fi: 'Näytä kaikki {n}', de: 'Alle {n} anzeigen', ja: '{n}件すべて表示', es: 'Mostrar todo ({n})', 'pt-BR': 'Mostrar todos ({n})',
  'zh-CN': '显示全部{n}个', ko: '전체 {n}개 보기', fr: 'Tout afficher ({n})', it: 'Mostra tutti ({n})', nl: 'Alle {n} tonen', sv: 'Visa alla {n}',
};

/**
 * Pitkä korttilista: puhelimella näkyy neljä ensimmäistä ja nappi, joka avaa loput (SAANNOT 53). Kortit pysyvät HTML:ssä.
 * Avattu lista muistetaan istunnon ajan, joten takaisin palaava kävijä löytää saman kohdan (SAANNOT 135).
 */
export default function PitkaLista({ avain, className, children }: { avain: string; className: string; children: ReactNode }) {
  const { locale } = useLocale();
  const muisti = `lv-lista-${avain}`;
  const [auki, setAuki] = useState(() => {
    try { return sessionStorage.getItem(muisti) === '1'; } catch { return false; }
  });
  const maara = Children.toArray(children).length;
  const avaa = () => {
    setAuki(true);
    try { sessionStorage.setItem(muisti, '1'); } catch { /* yksityinen ikkuna */ }
  };
  return (
    <>
      <div className={auki ? className : `${className} lb-lyhyt`}>{children}</div>
      {!auki && maara > 4 && (
        <button type="button" onClick={avaa} className="ev-nappi ev-nappi--toinen lb-naytakaikki">
          {KAIKKI[locale].replace('{n}', String(maara))}
        </button>
      )}
    </>
  );
}
