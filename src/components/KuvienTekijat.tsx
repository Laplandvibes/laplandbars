import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLocale } from '../i18n/useLocale';
import type { Locale } from '../i18n/config';
import { KUMPPANIT } from './AffiliateDisclosure';

/**
 * Kuvien tekijät yhtenä avattavana rivinä sivun lopussa ennen uutiskirjekorttia (SAANNOT 15, 83 c, 121). Kuvan päällä ei ole tekstiä.
 * Jokainen näytetty kuva ilmoittautuu itse (useKuvaaja), joten tekijä ei voi unohtua: CC BY ja BY-SA vaativat tekijän, lisenssin ja linkit.
 */
export interface Kuvaaja { avain: string; paikka?: string; tekija: string; lahde?: string; lisenssi?: string; lisenssiUrl?: string }

const OTSIKKO: Record<Locale, string> = {
  en: 'Photo credits', fi: 'Kuvien tekijät', de: 'Bildnachweise', ja: '写真のクレジット', es: 'Créditos de las fotos', 'pt-BR': 'Créditos das fotos',
  'zh-CN': '图片来源', ko: '사진 출처', fr: 'Crédits photo', it: 'Crediti fotografici', nl: 'Fotocredits', sv: 'Fotografer',
};
const VAPAA: Record<Locale, string> = {
  en: 'Public domain', fi: 'Vapaa käyttö', de: 'Gemeinfrei', ja: 'パブリックドメイン', es: 'Dominio público', 'pt-BR': 'Domínio público',
  'zh-CN': '公有领域', ko: '퍼블릭 도메인', fr: 'Domaine public', it: 'Pubblico dominio', nl: 'Publiek domein', sv: 'Fri att använda',
};

type Rekisteri = { lisaa: (k: Kuvaaja) => void; poista: (avain: string) => void; rivit: Kuvaaja[] };
const Ctx = createContext<Rekisteri | null>(null);

export function KuvaajaProvider({ children }: { children: ReactNode }) {
  const [t, setT] = useState<Record<string, { n: number; k: Kuvaaja }>>({});
  const lisaa = useCallback((k: Kuvaaja) => setT((v) => ({ ...v, [k.avain]: { n: (v[k.avain]?.n ?? 0) + 1, k } })), []);
  const poista = useCallback((avain: string) => setT((v) => {
    const n = (v[avain]?.n ?? 1) - 1;
    const uusi = { ...v };
    if (n <= 0) delete uusi[avain]; else uusi[avain] = { ...uusi[avain], n };
    return uusi;
  }), []);
  const arvo = useMemo(() => ({ lisaa, poista, rivit: Object.values(t).map((x) => x.k) }), [lisaa, poista, t]);
  return <Ctx.Provider value={arvo}>{children}</Ctx.Provider>;
}

export function useKuvaaja(k: Kuvaaja | null) {
  const r = useContext(Ctx);
  const lisaa = r?.lisaa;
  const poista = r?.poista;
  const avain = k?.avain;
  useEffect(() => {
    if (!k || !avain || !lisaa || !poista) return;
    lisaa(k);
    return () => poista(avain);
    // Kuvaajan tiedot ovat vakioita avaimen mukaan.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [avain, lisaa, poista]);
}

/** `kumppanit`: sivulla on kumppanilinkkejä, niistä kertova lause samassa reunassa (SAANNOT 63). `lisa`: sivun omat huomautukset ennen sitä. */
export default function KuvienTekijat({ kumppanit = false, lisa = [], etusivu = false }: { kumppanit?: boolean; lisa?: (string | null | false)[]; etusivu?: boolean }) {
  const { locale } = useLocale();
  const rivit = useContext(Ctx)?.rivit ?? [];
  const sep = locale === 'ja' || locale === 'zh-CN' ? '、' : ', ';
  const omat = lisa.filter((x): x is string => !!x);
  return (
    <div className={etusivu ? 'lb-loppu lb-loppu--etu' : 'lb-loppu'}>
      <div className="ev-sisus">
        {omat.map((x) => <p key={x} className="lb-kumppanit">{x}</p>)}
        {kumppanit && <p className="lb-kumppanit" role="note">{KUMPPANIT[locale]}</p>}
        {rivit.length > 0 && (
          <details className="lb-tekijat">
            <summary>{OTSIKKO[locale]} ({rivit.length})</summary>
            <ul>
              {rivit.map((r) => (
                <li key={r.avain}>
                  {r.paikka && <span translate="no">{r.paikka}{sep}</span>}
                  {r.lahde ? <a href={r.lahde} target="_blank" rel="noopener" translate="no">{r.tekija}</a> : <span translate="no">{r.tekija}</span>}
                  {r.lisenssi && (
                    <>
                      {sep}
                      {r.lisenssiUrl ? <a href={r.lisenssiUrl} target="_blank" rel="license noopener" translate="no">{r.lisenssi}</a> : VAPAA[locale]}
                    </>
                  )}
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </div>
  );
}
