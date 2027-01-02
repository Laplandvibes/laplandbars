/**
 * Lyhyt merkintä mainoslinkeistä 12 kielellä, sama koko verkostossa (säännöt 63 ja 144).
 *
 * Markkinoinnin kaupallinen tarkoitus näkyy linkin ja napin vieressä (KSL 2 luku 4 §). Kuluttaja-asiamiehen linjaus suosittelee sanoja
 * "mainos" ja "mainoslinkki", joten sanaa ei vaihdeta kumppanilinkiksi. Palkkio selitetään käyttöehdoissa (shared/Legal/TermsContent, kohta 3).
 */
export type MerkintaKieli = 'en' | 'fi' | 'de' | 'ja' | 'es' | 'pt-BR' | 'zh-CN' | 'ko' | 'fr' | 'it' | 'nl' | 'sv';

export interface Mainosmerkinta {
  /** Yhden napin tai linkin vieressä. */
  linkki: string;
  /** Usean linkin alla. */
  linkit: string;
  /** Sivun merkintä. */
  sivulla: string;
  /** Alaosan merkintä. Sama lause on shared/Footer.tsx:n kentässä `affiliate`. */
  sivustolla: string;
}

export const MAINOSMERKINTA: Record<MerkintaKieli, Mainosmerkinta> = {
  en: { linkki: 'Advertising link', linkit: 'Advertising links.', sivulla: 'This page contains advertising links.', sivustolla: 'This site contains ads and advertising links.' },
  fi: { linkki: 'Mainoslinkki', linkit: 'Mainoslinkkejä.', sivulla: 'Sivulla on mainoslinkkejä.', sivustolla: 'Sivustolla on mainoksia ja mainoslinkkejä.' },
  de: { linkki: 'Werbelink', linkit: 'Werbelinks.', sivulla: 'Diese Seite enthält Werbelinks.', sivustolla: 'Diese Website enthält Anzeigen und Werbelinks.' },
  ja: { linkki: '広告リンク', linkit: '広告リンクです。', sivulla: 'このページには広告リンクが含まれます。', sivustolla: 'このサイトには広告と広告リンクが含まれます。' },
  es: { linkki: 'Enlace publicitario', linkit: 'Enlaces publicitarios.', sivulla: 'Esta página contiene enlaces publicitarios.', sivustolla: 'Este sitio contiene anuncios y enlaces publicitarios.' },
  'pt-BR': { linkki: 'Link publicitário', linkit: 'Links publicitários.', sivulla: 'Esta página contém links publicitários.', sivustolla: 'Este site contém anúncios e links publicitários.' },
  'zh-CN': { linkki: '广告链接', linkit: '广告链接。', sivulla: '本页面包含广告链接。', sivustolla: '本网站包含广告和广告链接。' },
  ko: { linkki: '광고 링크', linkit: '광고 링크입니다.', sivulla: '이 페이지에는 광고 링크가 있습니다.', sivustolla: '이 사이트에는 광고와 광고 링크가 있습니다.' },
  fr: { linkki: 'Lien publicitaire', linkit: 'Liens publicitaires.', sivulla: 'Cette page contient des liens publicitaires.', sivustolla: 'Ce site contient des publicités et des liens publicitaires.' },
  it: { linkki: 'Link pubblicitario', linkit: 'Link pubblicitari.', sivulla: 'Questa pagina contiene link pubblicitari.', sivustolla: 'Questo sito contiene annunci e link pubblicitari.' },
  nl: { linkki: 'Advertentielink', linkit: 'Advertentielinks.', sivulla: 'Deze pagina bevat advertentielinks.', sivustolla: 'Deze site bevat advertenties en advertentielinks.' },
  sv: { linkki: 'Annonslänk', linkit: 'Annonslänkar.', sivulla: 'Sidan innehåller annonslänkar.', sivustolla: 'Webbplatsen innehåller annonser och annonslänkar.' },
};
