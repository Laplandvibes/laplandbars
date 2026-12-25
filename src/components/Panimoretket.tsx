import { useEffect, useRef, useState } from 'react';
import { useLocale } from '../i18n/useLocale';
import type { Locale } from '../i18n/config';
import { trackAffiliateClick } from '../lib/analytics';
import { gygSearchLink } from './GygSearchCta';
import { Nuoli } from './evOsat';

/** Sivun kieli GetYourGuiden widgetille, muuten se näyttää retket suomeksi kaikille. */
const GYG_KIELI: Record<Locale, string> = {
  en: 'en-US', fi: 'fi-FI', de: 'de-DE', ja: 'ja-JP', es: 'es-ES', 'pt-BR': 'pt-BR', 'zh-CN': 'zh-CN', ko: 'ko-KR', fr: 'fr-FR', it: 'it-IT', nl: 'nl-NL', sv: 'sv-SE',
};
type T = Record<Locale, string>;
const RIVIT: { q: string; sid: string; nimi: T; kuvaus: T }[] = [
  {
    q: 'Lappish dinner Rovaniemi', sid: 'craftbeer_card_dinner',
    nimi: { en: 'Dinners with food from Lapland', fi: 'Lappilaiset illalliset', de: 'Abendessen aus Lappland', ja: 'ラップランドのディナー', es: 'Cenas típicas de Laponia', 'pt-BR': 'Jantares típicos da Lapônia', 'zh-CN': '拉普兰晚餐', ko: '라플란드식 저녁 식사', fr: 'Dîners typiques de Laponie', it: 'Cene tipiche della Lapponia', nl: 'Diners uit Lapland', sv: 'Middagar med mat från Lappland' },
    kuvaus: { en: 'Reindeer, fish and salmon cooked by a fire.', fi: 'Poroa, kalaa ja tulen ääressä paistettua lohta.', de: 'Rentier, Fisch und am Feuer gegarter Lachs.', ja: 'トナカイ、魚、火のそばで焼いたサーモン。', es: 'Reno, pescado y salmón hecho junto al fuego.', 'pt-BR': 'Rena, peixe e salmão assado junto ao fogo.', 'zh-CN': '驯鹿肉、鱼，还有火边烤的三文鱼。', ko: '순록, 생선, 불 옆에서 구운 연어.', fr: 'Renne, poisson et saumon cuit près du feu.', it: 'Renna, pesce e salmone cotto accanto al fuoco.', nl: 'Rendier, vis en zalm die bij het vuur is gegaard.', sv: 'Ren, fisk och lax tillagad vid elden.' },
  },
  {
    q: 'Rovaniemi food tasting tour', sid: 'craftbeer_card_tasting',
    nimi: { en: 'Food and tasting tours', fi: 'Ruoka- ja maistelukierrokset', de: 'Ess- und Verkostungstouren', ja: 'フード＆テイスティングツアー', es: 'Tours gastronómicos y catas', 'pt-BR': 'Tours gastronômicos e degustações', 'zh-CN': '美食品鉴之旅', ko: '음식과 시음 투어', fr: 'Visites gourmandes et dégustations', it: 'Tour gastronomici e degustazioni', nl: 'Culinaire tours en proeverijen', sv: 'Mat- och provsmakningsturer' },
    kuvaus: { en: 'A guide takes you tasting in a small group.', fi: 'Opas vie sinut maistelemaan pienessä ryhmässä.', de: 'Ein Guide führt Sie in kleiner Gruppe zu Verkostungen.', ja: 'ガイドと少人数で試食に出かけます。', es: 'Un guía le lleva de degustación en un grupo pequeño.', 'pt-BR': 'Um guia leva você para degustar em um grupo pequeno.', 'zh-CN': '向导带小团去品尝。', ko: '가이드와 함께 소규모로 시식하러 갑니다.', fr: 'Un guide vous emmène déguster en petit groupe.', it: 'Una guida La porta a degustare in un piccolo gruppo.', nl: 'Een gids neemt u in een kleine groep mee om te proeven.', sv: 'En guide tar med dig på provsmakning i en liten grupp.' },
  },
  {
    q: 'Rovaniemi sauna evening', sid: 'craftbeer_card_sauna',
    nimi: { en: 'Sauna evenings', fi: 'Saunaillat', de: 'Saunaabende', ja: 'サウナの夜', es: 'Noches de sauna', 'pt-BR': 'Noites de sauna', 'zh-CN': '桑拿之夜', ko: '사우나의 밤', fr: 'Soirées sauna', it: 'Serate sauna', nl: 'Sauna-avonden', sv: 'Bastukvällar' },
    kuvaus: {
      en: 'Steam, a dip in the ice hole and warm food. Stay sober for the ice hole.', fi: 'Löylyä, avanto ja lämmintä syötävää. Mene avantoon selvin päin.', sv: 'Bastuånga, isvak och varm mat. Var nykter när du går i isvaken.',
      de: 'Aufguss, Eisloch und warmes Essen. Gehen Sie nur nüchtern ins Eisloch.', es: 'Vapor, un agujero en el hielo y comida caliente. Entre en el agua helada solo si no ha bebido.',
      fr: 'De la vapeur, un trou dans la glace et un repas chaud. N’allez dans l’eau glacée que si vous n’avez pas bu.', it: 'Vapore, buca nel ghiaccio e un pasto caldo. Entri nell’acqua gelata solo se non ha bevuto.',
      nl: 'Stoom, een wak en warm eten. Ga alleen nuchter het wak in.', 'pt-BR': 'Vapor, um buraco no gelo e comida quente. Só entre na água gelada se não tiver bebido.',
      ja: 'ロウリュ、氷の穴での水浴び、温かい食事。氷の穴には必ずお酒を飲まずに入ってください。', ko: '뜨거운 증기, 얼음 구멍 입수, 따뜻한 음식. 얼음 구멍에는 반드시 술을 마시지 않은 상태로 들어가세요.', 'zh-CN': '蒸汽、冰洞和热食。下冰洞之前绝对不要喝酒。',
    },
  },
];

/**
 * GetYourGuiden retket panimosivulla. Kolme hakua näkyy heti, ja widget tulee niiden tilalle vasta, kun se on latautunut (evästeluvan jälkeen).
 * Näin kävijä ei näe tyhjää laatikkoa. Partneritunnus ja cmp ovat samat kuin ennen.
 */
export default function Panimoretket() {
  const { locale } = useLocale();
  const ref = useRef<HTMLDivElement>(null);
  const [valmis, setValmis] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const kehys = () => (el.querySelector('iframe')?.offsetHeight ?? 0) > 300;
    if (kehys()) { setValmis(true); return; }
    setValmis(false);
    const mo = new MutationObserver(() => { if (kehys()) setValmis(true); });
    mo.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'height'] });
    return () => mo.disconnect();
  }, [locale]);
  return (
    <div className="lb-paneeli" style={{ position: 'relative' }} data-lv-sales-surface="gyg-activities">
      {!valmis && (
        <ul className="lb-rivilista">
          {RIVIT.map((r) => {
            const href = gygSearchLink(r.q, r.sid, locale);
            return (
              <li key={r.sid}>
                <a href={href} target="_blank" rel="sponsored nofollow noopener" onClick={() => trackAffiliateClick('getyourguide', `gyg_search:${r.sid}`, href)}>
                  <b>{r.nimi[locale]}</b><span>{r.kuvaus[locale]}</span><Nuoli suunta="ulos" />
                </a>
              </li>
            );
          })}
        </ul>
      )}
      {/* Latautuu näkymättömänä. Luettelo vaihtuu retkiin vasta, kun kehyksellä on korkeus. */}
      <div
        ref={ref}
        key={`gyg-${locale}`}
        className={valmis ? 'min-h-[160px]' : 'invisible pointer-events-none absolute inset-x-0 top-0'}
        data-gyg-widget="activities"
        data-gyg-partner-id="VRMKD7N"
        data-gyg-number-of-items="6"
        data-gyg-cmp="laplandbars-craftbeer"
        data-gyg-q="food tasting Lappish dinner Rovaniemi"
        data-gyg-locale-code={GYG_KIELI[locale]}
        data-gyg-currency="EUR"
      />
    </div>
  );
}
