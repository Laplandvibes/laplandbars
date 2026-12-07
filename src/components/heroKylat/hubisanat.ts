// Hubin paikkakuntasivujen sää-, lumi- ja revontulisanat 12 kielellä (laplandvibes src/components/locality/copy/<kieli>.ts,
// poimittu 7.12.2026 työkalulla nh_hubisanat.mjs). Samat sanat kuin hubin nyt-ruuduissa, jo natiivisti tarkistetut: älä käännä
// näitä uudelleen täällä, vaan muuta hubissa ja poimi uudelleen.
import type { Locale } from '../../i18n/config'

export interface HubiSanat {
  saa: Record<string, string>
  lumi: string
  revontuletOtsikko: string
  arvio: string
  lumiAla: string
  /** {km} = aseman etäisyys */
  lumiAlaKm: string
  /** {cm} = lumensyvyys */
  lumiArvo: string
  liianValoisaa: string
}

export const HUBISANAT: Record<Locale, HubiSanat> = {
  "fi": {"saa":{"clear":"selkeää","partly":"puolipilvistä","cloudy":"pilvistä","fog":"sumuista","rain":"vesisadetta","freezing":"jäätävää sadetta","snow":"lumisadetta","sleet":"räntäsadetta","thunder":"ukkosta"},"lumi":"Lunta","revontuletOtsikko":"Revontulet tänä yönä","arvio":"laskettu arvio","lumiAla":"lähin sääasema","lumiAlaKm":"sääasema {km} km päässä","lumiArvo":"{cm} cm","liianValoisaa":"liian valoisaa"},
  "en": {"saa":{"clear":"clear","partly":"partly cloudy","cloudy":"cloudy","fog":"fog","rain":"rain","freezing":"freezing rain","snow":"snow","sleet":"sleet","thunder":"thunderstorms"},"lumi":"Snow depth","revontuletOtsikko":"Northern lights tonight","arvio":"calculated estimate","lumiAla":"nearest weather station","lumiAlaKm":"weather station {km} km away","lumiArvo":"{cm} cm","liianValoisaa":"too light"},
  "de": {"saa":{"clear":"klar","partly":"teils bewölkt","cloudy":"bewölkt","fog":"Nebel","rain":"Regen","freezing":"gefrierender Regen","snow":"Schneefall","sleet":"Schneeregen","thunder":"Gewitter"},"lumi":"Schneehöhe","revontuletOtsikko":"Polarlichter heute Nacht","arvio":"berechnete Schätzung","lumiAla":"nächste Wetterstation","lumiAlaKm":"Wetterstation, {km} km entfernt","lumiArvo":"{cm} cm","liianValoisaa":"zu hell"},
  "sv": {"saa":{"clear":"klart","partly":"halvklart","cloudy":"molnigt","fog":"dimma","rain":"regn","freezing":"underkylt regn","snow":"snöfall","sleet":"snöblandat regn","thunder":"åska"},"lumi":"Snödjup","revontuletOtsikko":"Norrsken i natt","arvio":"beräknad uppskattning","lumiAla":"närmaste väderstation","lumiAlaKm":"väderstation {km} km bort","lumiArvo":"{cm} cm","liianValoisaa":"för ljust"},
  "nl": {"saa":{"clear":"helder","partly":"half bewolkt","cloudy":"bewolkt","fog":"mist","rain":"regen","freezing":"ijzel","snow":"sneeuw","sleet":"natte sneeuw","thunder":"onweer"},"lumi":"Sneeuwhoogte","revontuletOtsikko":"Noorderlicht vannacht","arvio":"berekende schatting","lumiAla":"dichtstbijzijnde weerstation","lumiAlaKm":"weerstation op {km} km","lumiArvo":"{cm} cm","liianValoisaa":"te licht"},
  "fr": {"saa":{"clear":"dégagé","partly":"partiellement nuageux","cloudy":"nuageux","fog":"brouillard","rain":"pluie","freezing":"pluie verglaçante","snow":"neige","sleet":"neige fondue","thunder":"orage"},"lumi":"Enneigement","revontuletOtsikko":"Aurores boréales cette nuit","arvio":"estimation calculée","lumiAla":"station météo la plus proche","lumiAlaKm":"station météo à {km} km","lumiArvo":"{cm} cm","liianValoisaa":"trop clair"},
  "it": {"saa":{"clear":"sereno","partly":"parzialmente nuvoloso","cloudy":"nuvoloso","fog":"nebbia","rain":"pioggia","freezing":"gelicidio","snow":"neve","sleet":"nevischio","thunder":"temporale"},"lumi":"Neve al suolo","revontuletOtsikko":"Aurora boreale stanotte","arvio":"stima calcolata","lumiAla":"stazione meteo più vicina","lumiAlaKm":"stazione meteo a {km} km","lumiArvo":"{cm} cm","liianValoisaa":"troppo chiaro"},
  "es": {"saa":{"clear":"despejado","partly":"parcialmente nublado","cloudy":"nublado","fog":"niebla","rain":"lluvia","freezing":"lluvia engelante","snow":"nieve","sleet":"aguanieve","thunder":"tormenta"},"lumi":"Espesor de nieve","revontuletOtsikko":"Auroras boreales esta noche","arvio":"estimación calculada","lumiAla":"estación meteorológica más cercana","lumiAlaKm":"estación a {km} km","lumiArvo":"{cm} cm","liianValoisaa":"demasiada luz"},
  "pt-BR": {"saa":{"clear":"céu limpo","partly":"parcialmente nublado","cloudy":"nublado","fog":"nevoeiro","rain":"chuva","freezing":"chuva congelante","snow":"neve","sleet":"chuva com neve","thunder":"trovoada"},"lumi":"Neve no solo","revontuletOtsikko":"Aurora boreal esta noite","arvio":"estimativa calculada","lumiAla":"estação meteorológica mais próxima","lumiAlaKm":"estação a {km} km","lumiArvo":"{cm} cm","liianValoisaa":"claro demais"},
  "ja": {"saa":{"clear":"晴れ","partly":"晴れ時々曇り","cloudy":"曇り","fog":"霧","rain":"雨","freezing":"着氷性の雨","snow":"雪","sleet":"みぞれ","thunder":"雷雨"},"lumi":"積雪","revontuletOtsikko":"今夜のオーロラ","arvio":"計算による推定","lumiAla":"最寄りの気象観測所","lumiAlaKm":"{km} km先の気象観測所","lumiArvo":"{cm} cm","liianValoisaa":"まだ明るい"},
  "ko": {"saa":{"clear":"맑음","partly":"구름 조금","cloudy":"흐림","fog":"안개","rain":"비","freezing":"어는비","snow":"눈","sleet":"진눈깨비","thunder":"뇌우"},"lumi":"적설","revontuletOtsikko":"오늘 밤 오로라","arvio":"계산된 추정치","lumiAla":"가장 가까운 기상 관측소","lumiAlaKm":"{km} km 떨어진 기상 관측소","lumiArvo":"{cm} cm","liianValoisaa":"아직 밝음"},
  "zh-CN": {"saa":{"clear":"晴","partly":"多云","cloudy":"阴","fog":"雾","rain":"雨","freezing":"冻雨","snow":"雪","sleet":"雨夹雪","thunder":"雷暴"},"lumi":"积雪深度","revontuletOtsikko":"今晚的北极光","arvio":"估算值","lumiAla":"最近的气象站","lumiAlaKm":"{km} km外的气象站","lumiArvo":"{cm} cm","liianValoisaa":"天还太亮"},
}
