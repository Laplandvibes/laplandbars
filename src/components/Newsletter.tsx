import UutiskirjeKortti from '../shared/uutiskirje/UutiskirjeKortti';
import { useLocale } from '../i18n/useLocale';
import { trackNewsletterSignup } from '../lib/analytics';

/**
 * Verkoston yhteinen uutiskirjekortti (Vesa 23.12.2026: sama kaikilla sivustoilla, sääntö 118). Sivusto valitsee vain johdannon aiheen ja yläreunan värin, joka on sama kuin yllä olevassa tummassa osiossa.
 * Otsikko, nappi, kuva, suostumus ja mitat tulevat yhteisestä osasta (lv-ops shared/uutiskirje), eikä niitä muuteta täällä.
 * Lähdetunnus `laplandbars` pysyy samana, jotta tilausluvut jatkuvat. Kortti on sivun viimeinen osio. Ei lupauksia hälytyksistä.
 */
const JOHDANTO = {
  en: 'Ice bars, après-ski spots and pubs in the fell villages. I tell you where to start a Lapland evening and which bars stay with you.',
  fi: 'Jääbaarit, afterski-paikat ja tunturikylien pubit. Kerron, mistä Lapin ilta kannattaa aloittaa ja mitkä baarit jäävät mieleen.',
  de: 'Eisbars, Après-Ski-Lokale und die Pubs der Fjälldörfer. Ich verrate Ihnen, wo ein Abend in Lappland am besten beginnt und welche Bars im Gedächtnis bleiben.',
  ja: 'アイスバー、アプレスキーの店、フェルの村のパブ。ラップランドの夜、最初の一軒はどこがよいか、記憶に残るのはどのバーかをお話しします。',
  es: 'Bares de hielo, locales de après-ski y pubs en los pueblos de fjäll. Le digo por dónde empezar la noche en Laponia y qué bares se quedan en la memoria.',
  'pt-BR': 'Bares de gelo, lugares de après-ski e pubs nas vilas de esqui. Conto por onde começar a noite na Lapônia e quais bares ficam na memória.',
  'zh-CN': '冰吧、滑雪后派对场地，还有山地村落的酒馆。拉普兰的夜晚该从哪里开场、哪些酒吧令人难忘，我来告诉你。',
  ko: '아이스 바, 애프터 스키, 펠 마을의 펍. 라플란드의 저녁을 어디서 시작할지, 어떤 바가 두고두고 생각나는지 알려드립니다.',
  fr: 'Bars de glace, adresses d\'après-ski et pubs des villages de fjäll. Je vous dis par où commencer la soirée en Laponie et quels bars on n\'oublie pas.',
  it: 'Ice bar, locali après-ski e pub nei villaggi dei fjäll. Le dico da dove conviene cominciare una serata in Lapponia e quali bar restano impressi.',
  nl: 'IJsbars, après-skiadressen en de pubs in de fjälldorpen. Van mij hoort u waar u een avond in Lapland begint en welke bars u bijblijven.',
  sv: 'Isbarer, afterskiställen och pubar i fjällbyarna. Jag berättar var du ska börja kvällen i Lappland och vilka barer som stannar kvar i minnet.',
};

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

export default function Newsletter() {
  const { locale: lang } = useLocale();
  return (
    <UutiskirjeKortti
      siteId="laplandbars"
      source="laplandbars"
      lang={lang}
      intro={JOHDANTO}
      topColor="var(--color-night)"
      supabaseUrl={SUPABASE_URL}
      supabaseAnonKey={SUPABASE_ANON_KEY}
      onSubscribed={trackNewsletterSignup}
    />
  );
}
