import type { Locale } from '../i18n/config';
import barMenus from './generated/bar-menus.json';

/**
 * Baarit ja jääbaarit: nimi, paikka, osoite, linkit ja varaus. Tekstit (tyyppi ja kuvaus) ovat 12 kielellä tiedostoissa
 * src/locales/<kieli>/pages.json (bars.venues.<nimi>, iceBars.venues.<nimi>), aukioloajat ja jääbaarien liput tiedostossa aukiolot.ts.
 * Hintoja ei näytetä ilman lähdettä (Hero 25.12.2026), siksi vanhat arviot tuopin hinnasta poistuivat.
 */
export type Localised = Record<Locale, string>;

export function pickLocalised(value: Localised | string, locale: Locale): string {
  return typeof value === 'string' ? value : value[locale];
}

/**
 * Kierros, jonka paikka itse myy (tarkistettu paikan omalta sivulta). Nimi, aikataulu ja hinta ovat pages.jsonissa
 * (bars.venues.<nimi>.tour). Vain toinen osoitteista on käytössä.
 */
export interface BarTour {
  /** Mittauksen tunniste, sama kuin AffiliateCTA:n `sid`. */
  sid: string;
  /** GetYourGuiden tuotepolku, avattu oikealla selaimella ennen lisäämistä. */
  gygProductPath?: string;
  /** Paikan oma varaussivu, kun GetYourGuidessa ei ole tuotetta. Ei kumppanilinkki. */
  directBookingUrl?: string;
}

export interface Bar {
  name: string;
  city: string;
  /** Katuosoite sellaisena kuin paikka sen julkaisee, ei käännetä. Tyhjä, jos omaa katuosoitetta ei ole. */
  address: string;
  /** Näkyvä osoiterivi, kun siinä on sanoja (paikka ilman katuosoitetta tai ajo-ohje). */
  addressLine?: Localised;
  website?: string;
  /**
   * Toimituksen poiminta, ei mainos: siitä ei makseta. Jos paikka joskus myydään, se tarvitsee oman kentän ja mainosmerkinnän,
   * koska Tietoa-sivu lupaa 12 kielellä, etteivät baarit maksa paikastaan.
   */
  featured?: boolean;
  tour?: BarTour;
}


export const bars: Bar[] = [
  // ROVANIEMI
  {
    // Verified 2026-07-26 against lapinpanimo.fi: the business is "Lapland
    // Brewery" (fi: Lapin Panimo), not "Lapland Brewery Pub"; Google Places
    // lists it as "Lapland Brewery" at Teollisuustie 14 B. The old copy placed
    // it in the city centre — Teollisuustie is an industrial estate outside it.
    // The named beer styles were unverifiable and have been dropped rather than
    // replaced with invented ones.
    name: 'Lapland Brewery',
    city: 'Rovaniemi',
    address: 'Teollisuustie 14 B, 96320 Rovaniemi',
    website: 'https://lapinpanimo.fi/en/',
    featured: true,
    tour: {
      sid: 'bar_lapland_brewery_pub',
      // Verified 2026-05-02: Lapin Panimo's brewery tour is NOT on GYG.
      // Direct pass-through to venue booking page until we negotiate a
      // direct affiliate or GYG list this product.
      directBookingUrl: 'https://lapinpanimo.fi/en/',
    },
  },
  {
    name: 'Café & Bar 21',
    city: 'Rovaniemi',
    address: 'Rovakatu 21, 96200 Rovaniemi',
    website: 'https://www.cafebar21.fi/en/home',
    featured: true,
  },
  {
    name: 'Uitto Pub',
    city: 'Rovaniemi',
    address: 'Korkalonkatu 25, 96200 Rovaniemi',
    website: 'https://www.raflaamo.fi/en/restaurant/rovaniemi/uitto-pub',
  },
  {
    name: 'Nook Lounge',
    city: 'Rovaniemi',
    address: 'Koskikatu 14, 96200 Rovaniemi',
    website: 'https://santashotels.fi/en/nook-lounge/',
  },
  {
    name: 'Bull Bar & Grill',
    city: 'Rovaniemi',
    address: 'Maakuntakatu 25, 96200 Rovaniemi',
    website: 'https://bullbar.fi/',
  },
  {
    name: 'Ice Bar @ Arctic SnowHotel',
    city: 'Rovaniemi',
    // Verified from arcticsnowhotel.fi/en/eat-drink/ice-bar/ 2026-07-10:
    // hours 11–22; access requires a Snowhotel entrance ticket (overnight
    // guests free) — no standalone ~€15 bar fee.
    address: 'Lehtoahontie 27, 97220 Sinettä',
    website: 'https://arcticsnowhotel.fi/en/eat-drink/ice-bar/',
    featured: true,
    tour: {
      sid: 'bar_ice_bar_arctic_snowhotel',
      // 🟢 11.9.2026: tuote on taas myynnissä — mitattu selaimella (Playwright,
      // selain-UA): URL pysyy tuotesivulla, otsikko "Arctic SnowHotel Visit
      // with Ice Bar - 2026", "From €170", "Check availability", ei
      // unavailable-tekstiä. Ilman tätä kortti lupasi "Live-hinta
      // GetYourGuidessa" ilman yhtään linkkiä (Vesa 11.9.). Jos tuote katoaa
      // uudelleen, poista rivi JA vaihda priceFrom — älä jätä lupausta.
      gygProductPath: 'rovaniemi-l2653/rovaniemi-arctic-snowhotel-visit-with-ice-bar-t1130814',
      // (historia) gygProductPath removed 2026-07-30: the product
      // `rovaniemi-arctic-snowhotel-visit-with-ice-bar-t1130814` has been
      // delisted. It does not 404 — GetYourGuide redirects it to the generic
      // Rovaniemi listing, so the card named this exact ice bar while the link
      // dropped the visitor into a city-wide list.
      //
      // No replacement exists: `nightlife-bars-tc109` has TWO products in the
      // whole of Lapland, so pointing at another bar product would be inventing
      // relevance. The card falls back to `directBookingUrl` (Bars.tsx already
      // branches on that), which is the honest outcome.
    },
  },

  // LEVI
  {
    name: 'Hullu Poro Areena',
    city: 'Levi',
    // Verified 2026-07-26 against hulluporo.fi: the venue states "up to 1700
    // people ... over Areena's two floors", "ten bars and a large dance floor",
    // and that it opened in 2001. It does NOT claim to be Finland's biggest
    // après-ski venue — that superlative was ours and is unverifiable, so it is
    // replaced with the operator's own numbers.
    address: 'Hissitie 12, 99130 Levi',
    website: 'https://www.hulluporo.fi/en/restaurants/hullu-poro-areena/',
    featured: true,
  },
  {
    name: 'Bar Ihku',
    city: 'Levi',
    address: 'Keskuskuja 3 A, 99130 Levi',
    // 2026-07-26: ihkubar.fi no longer resolves to the venue (TLS cert belongs
    // to wisenetwork.fi). The chain's own site is barihku.fi; Levi page below.
    website: 'https://barihku.fi/levi',
    featured: true,
  },
  {
    name: 'Pub Hölmölä',
    city: 'Levi',
    address: 'Hiihtäjänkuja 10, 99130 Levi',
    website: 'https://www.hulluporo.fi/en/restaurants/pub-holmola/',
  },
  {
    // Verified 2026-07-26 against pubsohva.fi: the venue trades as "Public
    // House Sohva". Google Places lists it as "Public House Sohva levi".
    name: 'Public House Sohva',
    city: 'Levi',
    address: 'Leviraitti 4 B, 99130 Levi',
    website: 'https://pubsohva.fi/',
  },
  {
    name: 'Bar Alakerta',
    city: 'Levi',
    address: 'Myllyjoentie 2, 99130 Levi',
    // Verkkosivulinkki poistettu 2026-08-10: alakerta.bar palauttaa HTTP 500
    // kaikilla varianteilla (www, http, apex) — palvelinvirhe, ei vaara polku.
    // Vaihtoehtoista osoitetta ei ole. Löytyi uudella kuukausivahdilla
    // ensimmäisellä ajolla. Jos sivusto palaa, lisää website-kenttä takaisin.
  },
  {
    name: 'Pub Old Mates',
    city: 'Levi',
    address: 'Tähtitie 4, 99130 Levi',
    website: 'https://oldmates.fi/levi',
  },

  // YLLÄS
  {
    name: 'Selvä Pyy',
    city: 'Ylläs',
    address: 'Tunturintie 16, 95970 Äkäslompolo',
    website: 'https://selvapyy.fi',
    featured: true,
  },
  {
    name: 'Pirtukellari Night Club',
    city: 'Ylläs',
    // Verified 2026-07-26: Pirtukellari is at Lapland Hotels Äkäshotelli, in the
    // same building as the Pirtukirkko restaurant. The "only nightclub in Ylläs"
    // claim is dropped — the hotel's own listings name Parvi as a second
    // late-night option — as is the unsourced "village of 400 people" figure.
    address: 'Äkäsentie 10, 95970 Äkäslompolo',
  },

  // SAARISELKÄ
  {
    name: 'Gastropub Giitu',
    city: 'Saariselkä',
    address: 'Revontulentie 1, 99830 Saariselkä',
    website: 'https://gastropubgiitu.fi/en/home',
    featured: true,
  },
  // REMOVED 2026-07-26 — "Pirtti Pub & Restaurant" was not a real business.
  // Google Places Text Search returned zero candidates for the name. The
  // website on the entry (pirkonpirtti.fi) belongs to Ravintola Pirkon Pirtti,
  // Honkapolku 2, 99800 Saariselkä (the entry had 99830), which its own site
  // describes as a traditional à la carte restaurant with no bar or pub, and
  // which is independent rather than part of the Santa's Hotel Tunturi complex
  // as the copy claimed. A restaurant with no bar does not belong in a bars and
  // pubs guide, so the card is removed rather than relabelled.

  // --- GEMS added 2026-06-11 (verified addresses/hours) ---
  {
    name: 'Kauppayhtiö',
    city: 'Rovaniemi',
    address: 'Valtakatu 24, 96200 Rovaniemi',
    website: 'https://www.kauppayhtio.fi/',
    featured: true,
  },
  {
    name: 'Rovaniemen Oluthuone',
    city: 'Rovaniemi',
    address: 'Koskikatu 20, 96200 Rovaniemi',
    website: 'https://www.rovaniemenoluthuone.fi/',
  },
  {
    // Lähde https://www.wanhamestari.fi/ravintola/wanha-mestari-keskusta-rovaniemi/ (luettu 18.10.2026):
    // Koskikatu 11, 96200 Rovaniemi; Ma–To 14–01, Pe 14–02, La 12–02, Su 14–24; "laaja valikoima juomia
    // ja hyvää musiikkia viikon jokaisena päivänä". Ketjusivulla ei hintoja eikä toistuvia tapahtumia, joten
    // niitä ei luvata. Sama osoite oli ennen Hemingway's (Restel); LV:n oma kuva 15.10.2026 sisältä näyttää
    // tiskin takana yhä taulun "HEMINGWAY'S DRAFT BEERS". Kortin kuva: oma julkisivukuva 20261015_183822.
    name: 'Wanha Mestari Keskusta Rovaniemi',
    city: 'Rovaniemi',
    address: 'Koskikatu 11, 96200 Rovaniemi',
    website: 'https://www.wanhamestari.fi/ravintola/wanha-mestari-keskusta-rovaniemi/',
  },
  {
    name: 'MustaKissa Kuppila',
    city: 'Rovaniemi',
    address: 'Kansankatu 2, 96100 Rovaniemi',
    website: 'https://www.facebook.com/MustaKissaKuppila/',
  },
  {
    name: 'Pub Sarvi',
    city: 'Rovaniemi',
    address: 'Hillapolku 9, 96500 Rovaniemi',
    website: 'https://www.facebook.com/pubsarvi/',
  },
  {
    name: 'Roy Club',
    city: 'Rovaniemi',
    address: 'Maakuntakatu 24, 96200 Rovaniemi',
    website: 'https://www.royclub.fi/',
  },
  {
    name: "V'inkkari",
    city: 'Levi',
    address: 'Hissitie 6, 99130 Levi',
    website: 'https://www.levi.fi/en/services/restaurant-vinkkari/',
    featured: true,
  },
  {
    name: 'Restaurant Tuikku',
    city: 'Levi',
    address: 'Tuikuntie 11, 99130 Levi',
    website: 'https://www.levi.fi/en/services/panoramic-restaurant-tuikku/',
  },
  {
    name: 'Bar Kaappi',
    city: 'Ylläs',
    address: 'Vaeltajantie 2, 95980 Ylläsjärvi',
    website: 'https://yllas.fi/en/restaurant/bar-kaappi/',
  },
  {
    name: 'Teerenpesä',
    city: 'Saariselkä',
    address: 'Saariseläntie 5, 99830 Saariselkä',
    website: 'https://teerenpesa.fi/en/',
    featured: true,
  },

  {
    // Lähde https://barihku.fi/ruka · https://www.scandichotels.com/hotels/finland/ruka-kuusamo/scandic-rukahovi/restaurant-bar (luettu 12.9.2026)
    // Source conflict: Scandic's own restaurant page currently shows both Bar Ihku and the After Ski
    // terrace as closed with the note 'Open again 18.6.2026' - a date already three months past on
    // 12.9.2026, so that listing looks stale. barihku.fi lists active hours, and per rule 3 the
    // venue's own page is trusted. K18 from 21 onward. barihku.fi writes the address as 93830
    // Kuusamo, Scandic writes Rukankyläntie 15, Rukatunturi - the same building. Seasonal set true
    // on the strength of Scandic's closed-and-reopening listing; barihku.fi alone does not state a
    // season. · Aukiolo lahteessa (ei kaannoskoneen kaavassa): Daily from 14, karaoke Sun-Thu 21-02,
    // Fri-Sat 21-04, night club Fri 21-04, Sat 22-04 · Hinta lahteessa: Door tickets from EUR 8,
    // artist nights EUR 10-25
    name: 'Bar Ihku Ruka',
    city: 'Ruka',
    address: 'Rukankyläntie 15, 93830 Kuusamo',
    website: 'https://barihku.fi/ruka',
  },
  {
    // Lähde https://rukapalvelu.fi/en/restaurant-zone/ · https://rukapalvelu.fi/ravintolazone/ (luettu 12.9.2026)
    // Name differs by language on the operator's own site: 'Ravintola Zone' in Finnish, 'Restaurant
    // Zone' in English. Gig tickets are sold online and at the door from 21, but no ticket price is
    // published. seasonal set false because the site publishes one year-round daily schedule and
    // states no season; skiIn set false because the site makes no slope-side claim and the address
    // is in the village centre. · Aukiolo lahteessa (ei kaannoskoneen kaavassa): Daily 8-04
    name: 'Ravintola Zone',
    city: 'Ruka',
    address: 'Rukankyläntie 13, 93830 Rukatunturi',
    website: 'https://rukapalvelu.fi/en/restaurant-zone/',
  },
  {
    // Lähde https://www.ravintolapiste.fi · https://www.ravintolapiste.fi/yhteystiedot/ (luettu 12.9.2026)
    // The site publishes a dated season calendar rather than a standing week: 16.-19.9. and
    // 23.-26.9. Wed-Sat 11-18 (kitchen to 20 on 25.-26.9.), then daily 11-18 from 30.9. The hours
    // field holds the from-30.9. pattern. The contact page lists no hours at all. seasonal set true
    // because the venue publishes only dated blocks, not a year-round schedule. ruka.fi calls it
    // 'Restaurant Piste'. · Aukiolo lahteessa: Daily 11-18
    name: 'Rinneravintola Piste',
    city: 'Ruka',
    address: 'Rukankyläntie 17, 93825 Kuusamo',
    website: 'https://www.ravintolapiste.fi/',
  },
  {
    // Lähde https://hankibaari.fi/ruka/ · https://hankibaari.fi/in-english/ (luettu 12.9.2026)
    // Same-name trap checked: Hanki Baari has two locations. The Ruka one is Rukankyläntie 11, 93830
    // Rukatunturi, phone 040 774 0504; the Pyhä one is a separate venue (phone 041 310 7985)
    // currently closed for the season and reopening on Independence Day. The site shows Fri as
    // '11:00-21:00 (23:00)' and Sat as '12:00-21:00 (23:00)', i.e. extended to 23 on some days - the
    // hours field carries the base times only. The EUR 10-15 figure is gig ticket pricing, not drink
    // pricing. Under-18s after 21 must be with a parent. skiIn set false: village address, no
    // slope-side claim on its own site. · Aukiolo lahteessa: Mon-Thu 11-18, Fri 11-21, Sat 12-21,
    // Sun 12-17 · Hinta lahteessa: Gig tickets typically EUR 10-15
    name: 'Hanki Baari',
    city: 'Ruka',
    address: 'Rukankyläntie 11, 93830 Rukatunturi',
    website: 'https://hankibaari.fi/ruka/',
  },
  {
    // Lähde https://www.scandichotels.com/hotels/finland/ruka-kuusamo/scandic-rukahovi/restaurant-bar · https://www.ruka.fi/en/travelling-to-kuusamo/food-and-entertainment/after-ski-and-bars (luettu 12.9.2026)
    // Scandic's own page writes the name simply as 'Lobby bar'; 'Lobby Bar Scandic Rukahovi' is
    // ruka.fi's label, kept here so the entry is identifiable. Café hours are daily 7-01:30, bar
    // hours daily 9-01:30 - the hours field carries the bar. The postal code is not printed on the
    // Scandic page; 93830 for Rukankyläntie 15 is taken from barihku.fi, which is in the same
    // building. skiIn true because Scandic describes the hotel as genuine ski-in, ski-out with the
    // slopes and lifts in front of it. The Finnish-language Scandic URL timed out repeatedly on
    // fetch; the English page was read in a browser. · Aukiolo lahteessa (ei kaannoskoneen
    // kaavassa): Daily 9-01:30
    name: 'Lobby Bar Scandic Rukahovi',
    city: 'Ruka',
    address: 'Rukankyläntie 15, 93830 Rukatunturi',
    website: 'https://www.scandichotels.com/hotels/finland/ruka-kuusamo/scandic-rukahovi/restaurant-bar',
  },
  {
    // Lähde https://www.ravintolacolorado.fi/en/colorado-ruka/ · https://www.ravintolacolorado.fi/ruka/ (luettu 12.9.2026)
    // Three spellings of the name in circulation: the English page heads it 'Restaurant Colorado
    // Ruka', the Finnish page 'Ravintola Colorado Bar&Grill', ruka.fi 'Colorado Bar & Grill'. Small
    // conflict between the venue's own two language versions on kitchen closing: FI says Sun-Thu to
    // 21 and Fri-Sat to 21:30, EN says Sun-Thu to 20:30 and Fri-Sat to 21. Bar hours above are
    // identical in both. Breakfast is served Nov-Mar (the FI page says 'November onward'); live
    // music entry is free. skiIn false - village centre, no slope-side claim. · Aukiolo lahteessa:
    // Mon-Thu 14-22, Fri-Sat 14-24, Sun 14-22 · Hinta lahteessa: Breakfast EUR 14.50 for adults, EUR
    // 8 for ages 3-12
    name: 'Restaurant Colorado Ruka',
    city: 'Ruka',
    address: 'Rukankyläntie 6, 93825 Kuusamo',
    website: 'https://www.ravintolacolorado.fi/en/colorado-ruka/',
  },
  {
    // Lähde https://springbreak.ruka.fi/en/afterski · https://www.ruka.fi/en/events/harmaa-rinne-monomesta-laura-vartio-harvest-nosso-nova (luettu 12.9.2026)
    // No own website - ruka.fi links only to Facebook, and Facebook returned a login wall in the
    // browser, so nothing was read from the venue itself. No street address, postal code or opening
    // hours are published on any page I could open; both fields left as found. Warning for whoever
    // fills this in later: some directories put Monomesta at Rukankyläntie 17, but that address
    // belongs to Rinneravintola Piste - do not copy it across. seasonal and skiIn are inferred from
    // the destination site's own statement that access requires ski equipment and a valid lift
    // ticket.
    name: 'Monomesta',
    city: 'Ruka',
    address: '',
    addressLine: {
      en: 'At the foot of the Pessari slopes, Ruka ski resort, Kuusamo',
      fi: 'Pessarin rinteiden juurella, Rukan hiihtokeskus, Kuusamo',
      de: 'Am Fuß der Pessari-Pisten, Skigebiet Ruka, Kuusamo',
      sv: 'Vid foten av Pessari-backarna, skidorten Ruka, Kuusamo',
      fr: 'Au pied des pistes de Pessari, station de Ruka, Kuusamo',
      it: 'Ai piedi delle piste di Pessari, comprensorio sciistico di Ruka, Kuusamo',
      nl: 'Aan de voet van de Pessari-pistes, skigebied Ruka, Kuusamo',
      es: 'Al pie de las pistas de Pessari, estación de esquí de Ruka, Kuusamo',
      'pt-BR': 'No pé das pistas de Pessari, estação de esqui de Ruka, Kuusamo',
      ja: 'クーサモ、ルカ・スキーリゾートのPessariゲレンデのふもと',
      ko: '쿠사모 루카 스키 리조트, Pessari 슬로프 발치',
      'zh-CN': '库萨莫鲁卡滑雪场，Pessari 雪道脚下',
    },
    website: 'https://www.facebook.com/Monomesta',
  },
  {
    // Lähde https://www.fonecta.fi/profiili/bar-cafe-ski-booster-ruka/2869876 · https://www.ruka.fi/en/travelling-to-kuusamo/food-and-entertainment/restaurants (luettu 12.9.2026)
    // Weakest entry here - nothing came from the venue itself. Its own domain rukabooster.fi is
    // registered but dead: HTTPS fails on a certificate mismatch (the cert covers only *.zoner.fi)
    // and HTTP returns a 403 with no index page. ruka.fi therefore links to Facebook, which needs a
    // login. Everything above except the ruka.fi name comes from the Fonecta business profile, which
    // registers it as 'Bar Cafe Ski Booster Ruka' under category 'Pubit ja baarit'. Fonecta also
    // marks the hours 'sopimuksen mukaan' (by agreement) and shows extra 00-02 blocks on Sat and
    // Sun, meaning Fri and Sat nights run past midnight - the hours field is my reading of that, not
    // a verbatim quote. seasonal and skiIn are set false only because no source I could open
    // confirms either; treat both as unverified rather than checked. · Aukiolo lahteessa: Wed-Thu
    // 11-22, Fri-Sat 11-24, Sun 11-22, Mon-Tue closed
    name: 'Ski Booster',
    city: 'Ruka',
    address: 'Ahon Jussintie 7, 93830 Rukatunturi',
    website: 'https://www.facebook.com/skibooster',
  },
  {
    // Lähde https://www.ruka.fi/en/events/rukan-salonki-ice-bar · https://www.ruka.fi/fi/tapahtumat/rukan-salonki-ice-bar (luettu 12.9.2026)
    // Stale listing - verify before publishing. The only page carrying this venue is ruka.fi, and
    // its dates read 4.2.2025-23.3.2025, a full season out of date, so whether the ice bar runs in
    // winter 2026-27 is unconfirmed. The operator's own site rukansalonki.fi lists Ravintola
    // Kultala, Eraravintola Kymppi and Rukan Kuksa but does not mention an ice bar at all, so the
    // website field points at the resort's front page rather than a venue page. hours left empty on
    // purpose: ruka.fi shows the time range 16-18 with no weekdays attached, so no weekday pattern
    // could be confirmed. skiIn false - Salongintie 8 is at the chalets by Salonkijarvi, not at the
    // slopes.
    name: 'Rukan Salonki Ice Bar',
    city: 'Ruka',
    address: 'Salongintie 8, 93830 Rukatunturi',
    website: 'https://rukansalonki.fi/',
  },
  {
    // Lähde https://campkitchen.fi/en/ · https://www.ruka.fi/en/travelling-to-kuusamo/food-and-entertainment/restaurants (luettu 12.9.2026)
    // Borderline inclusion: food-led, and ruka.fi files it under restaurants rather than bars - it
    // qualifies here only because its own site names itself 'Kitchen & Bar' and sells drinks. Its
    // calendar is a dated sequence, not a standing week: 11.-27.9.2026 daily 14-20 with Fri-Sat
    // 12-20 (the hours field), 28.9.-10.10. daily 14-20, 11.-18.10. daily 12-20, closed
    // 19.10.-17.11.2026 for kitchen renovation, winter season from 19.11. daily 11-21. Note that
    // closure if publishing before mid-November. skiIn false - no slope-side claim on its own page.
    // · Aukiolo lahteessa: Daily 14-20, Fri-Sat 12-20
    name: 'CAMP Kitchen & Bar',
    city: 'Ruka',
    address: 'Bistrotie 2, 93830 RUKATUNTURI',
    website: 'https://campkitchen.fi/en/',
  },
  {
    // Lähde https://rukankeilahalli.fi/yhteystiedot/ · https://rukankeilahalli.fi/palvelut/ (luettu 12.9.2026)
    // The site uses two names for itself: 'Rukan keilahalli' in Finnish and 'Rukatunturi Bowling' in
    // the contact-page heading and footer. Its own page warns 'Aukioloajat voivat muuttua
    // varaustilanteen mukaan' (hours change with bookings). A search snippet gave a different
    // pattern (Fri-Sat 15-21, Sun 15-19); the hours above are taken from the venue's own contact
    // page, which is the more authoritative of the two. No drink prices are published, only bowling
    // and game prices. · Aukiolo lahteessa: Mon-Tue closed, Wed-Sat 15-21, Sun closed · Hinta
    // lahteessa: Glow bowling EUR 36 per lane hour, pool EUR 10 per hour
    name: 'Rukan keilahalli',
    city: 'Ruka',
    address: 'Rukatunturintie 9, 93830 Rukatunturi',
    website: 'https://rukankeilahalli.fi/',
  },
  {
    // Lähde https://rukanolkkari.fi/ · https://rukanolkkari.fi/en/menu/ (luettu 12.9.2026)
    // Hours left empty on purpose: at the time of reading the site states only 'WE ARE CLOSED IN
    // AUGUST / WE OPEN AGAIN IN SEPTEMBER' with no day-by-day table, so seasonal is set true on that
    // basis. skiIn is set true from the venue's own tagline 'Rinteesta suoraan sohvalle' / 'From the
    // slope straight to the sofa' and its Vuosseli valley-station location - the site does not state
    // ski-in access in so many words, so verify before publishing. Ruka's resort site calls the
    // venue 'Ruka's Livingroom' in English and lists it as 'Rukan Olkkari' in its Finnish register;
    // the venue itself uses only 'Rukan Olkkari'. Ruka.fi also reported the building previously
    // housed Vuosselin Pirtti and Roy Ski Pub, but that event page now returns 404, so the claim is
    // unverified. No prices published on the pages read.
    name: 'Rukan Olkkari',
    city: 'Ruka',
    address: 'Jussinkuja 3, 93830 Rukatunturi',
    website: 'https://rukanolkkari.fi/en/',
  },
  {
    // Lähde https://rukatonttu.fi/ · https://www.ruka.fi/fi/tulossa-kuusamoon/ruoka-ja-viihde/after-ski-ja-baarit (luettu 12.9.2026)
    // ruka.fi lists it on the after-ski, bars and night clubs page, but the venue's own site
    // presents it primarily as a hotel restaurant with a bar section - it is not a stand-alone bar.
    // Hours are the restaurant hours the site gives as valid 'from 10.9. onwards' (the sauna happens
    // to run the same Tue-Sat 17-21). No drink prices published; the only sourced prices are
    // breakfast EUR 19.50 and sauna EUR 14. · Aukiolo lahteessa: Tue-Sat 17-21
    name: 'Hotelli-ravintola Rukatonttu',
    city: 'Ruka',
    address: 'Hiihtostadionintie 1, 93825 Rukatunturi',
    website: 'https://rukatonttu.fi/',
  },
  {
    // Lähde https://www.tunturimarket.fi/tunturipub · https://www.tunturimarket.fi/ (luettu 12.9.2026)
    // Kitchen closes well before the bar: 21:30 Wed-Sat, 17:30 Sun. No prices published on any
    // source. · Aukiolo lahteessa (ei kaannoskoneen kaavassa): Mon-Tue closed, Wed-Thu 12-00
    // (kitchen to 21:30), Fri-Sat 12-03 (kitchen to 21:30), Sun 12-19 (kitchen to 17:30)
    name: 'TunturiPUB',
    city: 'Iso-Syöte',
    address: 'Romekievarintie 1, 93280 Syöte',
    website: 'https://www.tunturimarket.fi/tunturipub',
  },
  {
    // Lähde https://bistoria.fi/bistoria-iso-syote · https://bistoria.fi/viinit (luettu 12.9.2026)
    // Two conflicting hour sets: the venue's own page (breakfast + a la carte only) and syote.fi's
    // continuous 7:30-22/23. Group lunch by reservation. No source anywhere says the venue is
    // cashless. · Aukiolo lahteessa (ei kaannoskoneen kaavassa): Breakfast daily 8-10; a la carte
    // Tue-Sat 16-22 (own site, from 22.6.2026). The destination listing syote.fi shows the venue
    // open Mon-Thu 7:30-22, Fri 7:30-23, Sat 8-23, Sun 8-18. · Hinta lahteessa: Wine by the glass
    // from EUR 8.80 (Prosecco 12 cl); other glasses EUR 12.80
    name: 'Bistoria Iso-Syöte',
    city: 'Iso-Syöte',
    address: 'Romekievarintie 4, 93280 Syöte',
    website: 'https://bistoria.fi/bistoria-iso-syote',
  },
  {
    // Lähde https://skiparja.fi/parja-ski-bistro/ · https://skiparja.fi/ (luettu 12.9.2026)
    // Opening hours are on Facebook only, not on the website — do not publish invented hours. No
    // drinks list and no explicit liquor licence on any of the three sources; the drinking claim
    // rests on the site's own "ruokaa, juomaa ja viihdettä" and after-ski positioning. · Aukiolo
    // lahteessa (ei kaannoskoneen kaavassa): Not published online — the venue's own site says only
    // "Katso Facebookistamme" (check our Facebook)
    name: 'Pärjä Ski Bistro',
    city: 'Iso-Syöte',
    address: 'Takarinteentie 4, 93280 Pudasjärvi',
    website: 'https://skiparja.fi/parja-ski-bistro/',
  },
  {
    // Lähde https://hilltophotelisosyote.fi/ravintola-hilltop/ · https://syote.fi/en/products/restaurant-hilltop/ (luettu 12.9.2026)
    // Own site warns a la carte may be limited outside the winter season and can depend on advance
    // reservation. The bar is evidenced only by a photo caption on syote.fi, not by descriptive text
    // — do not describe it as a destination bar. Kitchen closes at 21, not 22. · Aukiolo lahteessa
    // (ei kaannoskoneen kaavassa): Breakfast 8-10:30, Cafe Hilltop 10:30-18, a la carte 16-22
    // (kitchen closes 21). The destination listing syote.fi shows the venue open daily 8-22. · Hinta
    // lahteessa: About EUR 10-40 per person (syote.fi)
    name: 'Ravintola Hilltop',
    city: 'Iso-Syöte',
    address: 'Isosyötteentie 246, 93280 Syöte',
    website: 'https://hilltophotelisosyote.fi/ravintola-hilltop/',
  },
  {
    // Lähde https://pikkusyote.fi/kotva (luettu 12.9.2026)
    // Not year-round. The page published 10.9.2026 states the season as 11.9.-3.10.2027, which is
    // internally inconsistent — treat the dates as needing confirmation and never publish Kotva as
    // an always-open restaurant. · Aukiolo lahteessa (ei kaannoskoneen kaavassa): Seasonal: open in
    // the ruska (autumn colour) season, Fri-Sat 17-22, kitchen to 21:30. The venue's own page dates
    // that window 11.9.-3.10. — confirm the year and dates before travelling. · Hinta lahteessa:
    // Three-course menu EUR 59, five-course menu EUR 79
    name: 'Restaurant Kotva',
    city: 'Iso-Syöte',
    address: 'Syötekeskuksentie 126, 93280 Syöte',
    website: 'https://pikkusyote.fi/kotva',
  },
  {
    // Lähde https://hankibaari.fi/pyha/ · https://hankibaari.fi/in-english/ (luettu 12.9.2026)
    // Kausiluontoinen: kiinni kesä–marraskuun, auki joulukuusta 2026. Puh. 041 310 7985. Tapahtumat
    // Facebookissa, ei omalla sivulla. · Aukiolo lahteessa (ei kaannoskoneen kaavassa): Kiinni
    // tarkistushetkellä 12.9.2026. Oma sivu: "Thanks for the season! Open again on December 2026."
    // Talvikaudella: klo 21 jälkeen K-18, paitsi alaikäiset vanhemman seurassa; tapahtumaillat aina
    // K-18.
    name: 'Hanki Baari Pyhä',
    city: 'Pyhä',
    address: 'Pohjoisrinteentie 1, 98530 Pyhätunturi',
    website: 'https://hankibaari.fi/pyha/',
  },
  {
    // Lähde https://www.pyha.fi/en/services/restaurants · https://www.pyha.fi/en/pyhasana (luettu 12.9.2026)
    // EI OMAA VERKKOSIVUA: pyha.fi linkittää Mestan kohdalla Instagram-tilin @mestapyha, joten
    // website on Instagram. Facebook-sivu (Mesta Pyhä | Pelkosenniemi) vaatii kirjautumisen — ei
    // päästy lähteelle. OSOITE EI VARMISTETTU KOHTEEN OMALTA PINNALTA: katuosoite Kultakeronkatu 21
    // löytyi vain hakukoneen kokoamasta tiedosta; pyha.fi kertoo vain 'next Hotel Kultakero' /
    // 'Kultakero 2 -rakennuksen vieressä'. Sama osoite Kultakeronkatu 21 on koko hotellikorttelilla
    // (myös CAMP, Popolo 21C, Calle-Talo), joten katunumero on uskottava mutta tarkistettava.
    // AUKIOLOT: ei omalla pinnalla — hakutulos mainitsi kesäkauden avautuvan 10.7. ja päivittäisen
    // 12-20, mutta tätä ei voitu vahvistaa lähteeltä, siksi hours on tyhjä. seasonal=true perustuu
    // näihin kausiavausilmoituksiin; ympärivuotisuutta ei väitetä missään lähteessä. skiIn=true
    // perustuu pyha.fi:n luokitteluun 'Slope restaurant' ja tekstiin 'in the heart of the slopes'.
    name: 'Mesta',
    city: 'Pyhä',
    address: 'Kultakeronkatu 21, 98530 Pyhätunturi',
    website: 'https://www.instagram.com/mestapyha/',
  },
  {
    // Lähde https://pyhadreams.fi/wine-bar · https://www.pyha.fi/fi/tapahtumat/pyha-dreams-kesan-viinibaari (luettu 12.9.2026)
    // Varmista päivät suoraan paikasta ennen julkaisua (heidi@pyhadreams.fi) — oma sivu ja pyha.fi
    // ovat eri mieltä. pyha.fi:n linkki pyhadreams.fi/food-and-wine on kuollut (404), oikea on
    // /wine-bar. · Aukiolo lahteessa (ei kaannoskoneen kaavassa): Kesäkausi 19.6.–20.9.2026, klo
    // 12–17. 🔴 Päivät ristiriidassa lähteissä: oma sivu sanoo ke–su, pyha.fi:n tapahtumasivu ti–la
    // (ja kauden lopuksi 21.9.). Kellonajat 12–17 löytyvät vain pyha.fi:stä, ei omalta sivulta.
    // Talvikausi marraskuun lopusta noin vappuun. · Hinta lahteessa: Viinimaistelu 89 €/hlö (max 8
    // hlöä, 5 viiniä, n. 2 h; hissilippu ei sisälly)
    name: 'Pyhä Dreams Wine Bar',
    city: 'Pyhä',
    address: 'Pyhä Dreams -maisemamökki, Pyhätunturin huippu, 98530 Pyhätunturi (Pelkosenniemi)',
    addressLine: {
      en: 'Pyhä Dreams scenic cabin, summit of Pyhätunturi, 98530 Pyhätunturi (Pelkosenniemi)',
      fi: 'Pyhä Dreams -maisemamökki, Pyhätunturin huippu, 98530 Pyhätunturi (Pelkosenniemi)',
      de: 'Aussichtshütte Pyhä Dreams, Gipfel des Pyhätunturi, 98530 Pyhätunturi (Pelkosenniemi)',
      sv: 'Utsiktsstugan Pyhä Dreams, toppen av Pyhätunturi, 98530 Pyhätunturi (Pelkosenniemi)',
      fr: 'Chalet panoramique Pyhä Dreams, sommet du Pyhätunturi, 98530 Pyhätunturi (Pelkosenniemi)',
      it: 'Baita panoramica Pyhä Dreams, cima del Pyhätunturi, 98530 Pyhätunturi (Pelkosenniemi)',
      nl: 'Uitzichthut Pyhä Dreams, top van de Pyhätunturi, 98530 Pyhätunturi (Pelkosenniemi)',
      es: 'Cabaña panorámica Pyhä Dreams, cima del Pyhätunturi, 98530 Pyhätunturi (Pelkosenniemi)',
      'pt-BR': 'Cabana panorâmica Pyhä Dreams, topo do monte Pyhätunturi, 98530 Pyhätunturi (Pelkosenniemi)',
      ja: 'ピュハのフェルの頂上、景観コテージPyhä Dreams（98530 Pyhätunturi、Pelkosenniemi）',
      ko: 'Pyhätunturi 정상 전망 오두막 Pyhä Dreams (98530 Pyhätunturi, Pelkosenniemi)',
      'zh-CN': '皮哈山顶 Pyhä Dreams 景观小屋（98530 Pyhätunturi，Pelkosenniemi）',
    },
    website: 'https://pyhadreams.fi/wine-bar',
  },
  {
    // Lähde https://www.camppyha.fi/en · https://www.camppyha.fi/en/yhteystiedot (luettu 12.9.2026)
    // NIMI: kohde kirjoittaa itse 'CAMP Kitchen & Bar PYHÄ' (versaalein PYHÄ); pyha.fi kirjoittaa
    // 'Pyhän Camp Kitchen & Bar'. Käytetty kohteen omaa muotoa. AUKIOLOT: omalta yhteystietosivulta
    // 'Breakfast from 8-10, Restaurant 4:00 PM–9:00 PM, Kitchen 4:00 PM–8:30 PM'. hours-kenttään on
    // otettu ravintola-/baariaika 16-21; aamiainen 8-10 ja keittiön sulkeutuminen 20:30 eivät mahdu
    // kaavaan. Omalla sivulla mainitaan myös yksittäisiä lauantaisulkemisia yksityistilaisuuksien
    // takia (esim. 19.9.). seasonal=false: mikään lähde ei rajaa toimintaa kaudelle, mutta
    // ympärivuotisuutta ei myöskään sanota suoraan — hotellin yhteydessä toimiva ravintola.
    // skiIn=false: pyha.fi luokittelee 'Bar/After ski, Private restaurant, Accessible' MUTTA EI
    // 'Slope restaurant' -tagilla. Sisarravintola CAMP RUKA toimii samalla brändillä ja camppyha.fi
    // voi ohjata Rukan sivulle — varmista aina /en/-polku. · Aukiolo lahteessa: Daily 16-21
    name: 'CAMP Kitchen & Bar PYHÄ',
    city: 'Pyhä',
    address: 'Kultakeronkatu 21, 98530 Pyhätunturi',
    website: 'https://www.camppyha.fi/en',
  },
  {
    // Lähde https://eatlappi.fi/en/restaurant-huttuhippu · https://eatlappi.fi/fi/huttuhippu (luettu 12.9.2026)
    // Baariperuste on vahva: kohteen oma sivu omistaa oman osion Huttu-Pubille ('own artisan brewery
    // products, a large variety of beers, whiskeys and rums'), ja pyha.fi luokittelee 'Bar/After
    // ski, Slope restaurant, Takeaway'. Keittiö sulkeutuu klo 21, ravintola klo 22. seasonal=false,
    // koska oma sivu sanoo 'Avoinna päivittäin' ympäri vuoden — mutta HUOM: huoltotauko
    // 25.10.–30.11., jonka jälkeen avautuu talvikaudelle 1.12. Sijainti Kulttuurikeskus Naavan ja
    // Hotelli Pyhätunturin välissä perheenrinteen vieressä. Puh. +358 (0)16 882 821, varaukset
    // sales@eatlappi.fi. · Aukiolo lahteessa: Daily 13-22
    name: 'Restaurant Huttuhippu',
    city: 'Pyhä',
    address: 'Ukonhattu 1, 98530 Pyhätunturi',
    website: 'https://eatlappi.fi/en/restaurant-huttuhippu',
  },
  {
    // Lähde https://www.tulikuuma.fi/restaurant/sport-bar-pyha/ · https://www.pyha.fi/en/services/restaurants (luettu 12.9.2026)
    // EI PÄÄSTY OMALLE VERKKOSIVULLE: pyha.fi linkittää sportbarpyha.fi (ja /in-english/), mutta
    // domain EI RESOLVOIDU (getaddrinfo ENOTFOUND / DNS-virhe, testattu 12.9.2026 sekä WebFetchilla
    // että selaimella). website-kenttään on siksi laitettu ylläpitäjän oma, toimiva sivu
    // tulikuuma.fi (Tulikuuma Kumpu Oy). Tarkista sportbarpyha.fi uudelleen ennen julkaisua.
    // NIMIRISTIRIITA: ylläpitäjän oma sivu kirjoittaa 'Sport Bar Pyhä' (otsikossa 'SPORT BAR PYHÄ'),
    // pyha.fi kirjoittaa 'SportBar Pyhä', Tripadvisor 'Sportbar'. Käytetty ylläpitäjän omaa muotoa.
    // AUKIOLORISTIRIITA: ylläpitäjän oma sivu antaa ma-su 17:00–00:00 (02) sekä tarkennukset
    // 'toukokuusta alkaen klo 17-23 (02)' ja '1.6. alkaen klo 17-00 (02)'. Kolmannen osapuolen
    // listauksissa esiintyy poikkeavat ajat (ma-to 17-02, pe 15-02, la 15-03, su 17-00) — luotettu
    // kohteen omaan sivuun sääntö 3:n mukaisesti. Yhteys: lauri.hamalainen@tulikuuma.fi, +358 45 257
    // 5509. · Aukiolo lahteessa: Daily 17-24
    name: 'Sport Bar Pyhä',
    city: 'Pyhä',
    address: 'Kultakeronkatu 4, 98530 Pyhätunturi',
    website: 'https://www.tulikuuma.fi/restaurant/sport-bar-pyha/',
  },
  {
    // Lähde https://www.sallatunturi.fi/en/restaurants/papana-pupi/ · https://www.sallatunturi.fi/ravintolat/papana-pupi/ (luettu 12.9.2026)
    // Hours are the site-wide banner measured live 12.9.2026: 'Avoinna: Vastaanotto ja Papana Pupi
    // klo 08:00-22:00, Ravintola Kiela 16:00-21:00'. On winter gig nights the pub runs later, but no
    // later closing time is published anywhere on their own site. Address Hangasjärventie 1 is
    // confirmed by the venue's own site and by Visit Salla event pages; one search-engine summary
    // claimed Hangasjärventie 2, which no first-party page supports. Sources place it at Salla Ski
    // Resort but never say slope-side or ski-in, so skiIn is left false. The venue has no separate
    // website of its own - it is a page on the Sallatunturin Tuvat site. · Aukiolo lahteessa (ei
    // kaannoskoneen kaavassa): Daily 8-22
    name: 'Papana Pupi',
    city: 'Salla',
    address: 'Hangasjärventie 1, 98900 Salla',
    website: 'https://www.sallatunturi.fi/en/restaurants/papana-pupi/',
  },
  {
    // Lähde https://keloravintola.fi/en/home/ · http://www.keloravintola.fi/yhteystiedot (luettu 12.9.2026)
    // NAME CLASH CHECKED: there is also a Keloravintola at Lapland Hotels Luostotunturi. This is the
    // Salla one - address Revontulentie 9, 98900 Salla, phone 044 236 8378, kelot@keloravintola.fi,
    // own domain keloravintola.fi, and the Salla municipal business directory lists it as
    // 'Sallatunturin Keloravintola, Revontulentie 9'. Hours 'Open daily: 1pm-8pm' read from
    // keloravintola.fi/en/home/ on 12.9.2026. Visit Salla and the venue's own site both say
    // year-round, hence seasonal=false. The same operator runs Itäkota / East Hut on the eastern
    // slope; that one their own site calls a small cafe and reports 'Closed. We will open again for
    // the winter season 26-27!', so it is not returned as a venue (see notFound). · Aukiolo
    // lahteessa: Daily 13-20
    name: 'Keloravintola',
    city: 'Salla',
    address: 'Revontulentie 9, 98900 Salla',
    website: 'https://keloravintola.fi/en/home/',
  },
  {
    // Lähde https://www.ravintolasallanmaja.fi/ · https://www.ravintolasallanmaja.fi/pubi/ (luettu 12.9.2026)
    // Hours and price are from the operator's own site, not an aggregator. Note an internal conflict
    // on that site: the English page says the pub is open Fri-Sat 21-04, while the Finnish front
    // page gives the more granular times used here. Sunday is simply absent from the hours block —
    // treat 'closed on Sunday' as an inference, not a stated fact. The earlier claim that it sits
    // 'between Sallatunturi and the village centre' is not in any source and has been removed. ·
    // Aukiolo lahteessa (ei kaannoskoneen kaavassa): Mon-Thu 11-18, Fri 11-18 and 22-04, Sat 12-18
    // and 22-02 (sometimes to 04), Sun no hours listed · Hinta lahteessa: Lunch buffet Mon-Thu
    // 11-14, EUR 13.50 (bread, salad buffet, drinks, coffee/tea)
    name: 'Ravintola Sallan Maja',
    city: 'Salla',
    address: 'Hautajärventie 32, 98900 Salla',
    website: 'https://www.ravintolasallanmaja.fi/',
  },
  {
    // Lähde https://www.visitsalla.fi/en/tekeminen/evakko-pub · http://www.kairalankievari.com/wp/ (luettu 12.9.2026)
    // NAME VARIES BY SOURCE, no single spelling is authoritative: 'Evakko Pub' on
    // kairalankievari.com and on Visit Salla's English page, 'Evakkopubi' on Visit Salla's Finnish
    // page, 'Kairalan Kievari/ Evakkopub' as the Facebook page name (category: Pubi), and 'Evakkopub
    // / Kairalan Kievari' in the Salla municipal business directory. HOURS UNCERTAIN: 'PE-LA 22-02'
    // comes from kairalankievari.com, whose page content appears to date from 2018; Visit Salla only
    // says 'The pub is open on weekends until early hours when needed'. Both sources say the pub
    // stays open longer (to 03) on live music nights. WEBSITE: majoitussalla.fi is the site linked
    // as the official one from both Visit Salla and their Facebook page; the older
    // kairalankievari.com (301 redirects to /wp/) is also theirs. Kairalan Kievari has also been
    // reported as planning a separate evening restaurant in the Salla village centre in the former
    // Tammukka premises - not open as far as any source shows. · Aukiolo lahteessa: Fri-Sat 22-02
    name: 'Evakko Pub',
    city: 'Salla',
    address: 'Vallovaarantie 209, 98900 Salla',
    website: 'https://www.majoitussalla.fi/',
  },
  {
    // Lähde https://www.laplandhotels.com/en/hotels-and-destinations/luosto/lapland-hotels-luostotunturi/restaurants · https://www.laplandhotels.com/en/hotels-and-destinations/luosto/lapland-hotels-luostotunturi/events (luettu 12.9.2026)
    // Hours are not published as fixed weekly opening times by the venue; they follow the event
    // calendar. Do not reuse luosto.fi's "Fri-Sat 20-01" as if it were the venue's own figure.
    // Ticket prices of 15-20 EUR belong to Keloravintola's dance evenings, not to Karhu. · Aukiolo
    // lahteessa (ei kaannoskoneen kaavassa): Event-driven; check the hotel's own event calendar.
    // Karaoke on most evenings during the autumn ruska season (Sept 2026 calendar lists karaoke
    // Sun-Thu as well as Fri-Sat); the one time printed is 20-01. luosto.fi lists "every Friday and
    // Saturday 20-01", which the hotel's own calendar contradicts. · Hinta lahteessa: No entry fee
    // for karaoke (K-18). Live-band nights at Karhu 10 EUR. Cloakroom fee 3 EUR, not included in
    // ticket prices.
    name: 'Nightclub Karhu',
    city: 'Luosto',
    address: 'Luostontie 1, 99555 Luosto (Lapland Hotels Luostotunturi)',
    website: 'https://www.laplandhotels.com/en/hotels-and-destinations/luosto/lapland-hotels-luostotunturi/events',
  },
  {
    // Lähde https://www.laplandhotels.com/en/hotels-and-destinations/luosto/lapland-hotels-luostotunturi/restaurants · https://www.laplandhotels.com/fi/hotellit-ja-kohteet/luosto/lapland-hotels-luostotunturi/ravintolat (luettu 12.9.2026)
    // The hotel publishes opening hours only as dated seasonal windows, never as a standing daily
    // time. Any published figure must carry its date range or it goes stale on 27.9.2026. · Aukiolo
    // lahteessa (ei kaannoskoneen kaavassa): Seasonal, published as date ranges by the hotel:
    // 4.9.-26.9.2026 daily 12-22; 27.9.-20.11.2026 daily 16-22 (earlier summer periods 22.6.-9.8.
    // 12-22 and 10.8.-3.9. 16-22)
    name: 'Rumpu Bar (Rumpubaari)',
    city: 'Luosto',
    address: 'Luostontie 1, 99555 Luosto (Lapland Hotels Luostotunturi)',
    website: 'https://www.laplandhotels.com/en/hotels-and-destinations/luosto/lapland-hotels-luostotunturi/restaurants',
  },
  {
    // Lähde https://punakettu.fi/en/contact-information/ · https://punakettu.fi/wp-content/uploads/2026/09/juomalista-092026.pdf (luettu 12.9.2026)
    // Named tap beers (Karhu 4.6%, 1664 Blanc, seasonal tap) and the bottled Lapin Panimo / Tornio
    // Panimo claim could not be found in the drinks-list PDF text and must not be published until
    // read off the physical or a readable list. Same for the 10 EUR half-litre. · Aukiolo lahteessa
    // (ei kaannoskoneen kaavassa): Daily 12-21 during the published window 7.-29.9.2026; the site
    // publishes hours only as dated periods, so verify before each season
    name: 'Restaurant Punakettu',
    city: 'Luosto',
    address: 'Luostontie 4, 99555 Luosto',
    website: 'https://punakettu.fi/en/',
  },
  {
    // Lähde https://eatlappi.fi/en/restaurant-vaisko · https://www.luosto.fi/en/services/restaurants (luettu 12.9.2026)
    // Winter-season venue: opens 26.11.2026 for the 2026-2027 season. luosto.fi's Google-fed hours
    // list shows it as open in the next 7 days, which contradicts the restaurant's own announcement
    // — do not use the aggregator here. · Aukiolo lahteessa (ei kaannoskoneen kaavassa): Closed at
    // the time of checking. Season 2026-2027 opens 26 November 2026; no daily hours published
    name: 'Restaurant Vaisko',
    city: 'Luosto',
    address: 'Hartsutie 1, 99555 Luosto',
    website: 'https://eatlappi.fi/en/restaurant-vaisko',
  },
  {
    // Lähde https://aarnikota.fi/en/ · https://www.luosto.fi/en/services/restaurants (luettu 12.9.2026)
    // Opens only in defined seasonal windows; the current one is the Ruska season 3.9.-27.9.2026.
    // Publish the window, not a bare weekday range. No reservations are taken for the 11-16 daytime
    // slot. · Aukiolo lahteessa (ei kaannoskoneen kaavassa): Wed-Sun 11-16 during the published
    // Ruska season 3.9.-27.9.2026; evenings by request for groups. No day-time reservations taken
    // for 11-16
    name: 'Aarnikota',
    city: 'Luosto',
    address: 'Kerotie 10, 99555 Luosto',
    addressLine: {
      en: 'Kerotie 10, 99555 Luosto (at the end of Kerotie road, Aarniluosto)',
      fi: 'Kerotie 10, 99555 Luosto (Kerotien päässä, Aarniluosto)',
      de: 'Kerotie 10, 99555 Luosto (am Ende der Kerotie, Aarniluosto)',
      sv: 'Kerotie 10, 99555 Luosto (i slutet av Kerotie, Aarniluosto)',
      fr: 'Kerotie 10, 99555 Luosto (au bout de la route Kerotie, Aarniluosto)',
      it: 'Kerotie 10, 99555 Luosto (in fondo alla strada Kerotie, Aarniluosto)',
      nl: 'Kerotie 10, 99555 Luosto (aan het einde van de Kerotie, Aarniluosto)',
      es: 'Kerotie 10, 99555 Luosto (al final de la calle Kerotie, Aarniluosto)',
      'pt-BR': 'Kerotie 10, 99555 Luosto (no fim da rua Kerotie, Aarniluosto)',
      ja: 'Kerotie 10, 99555 Luosto（Kerotie通りの突き当たり、Aarniluosto）',
      ko: 'Kerotie 10, 99555 Luosto (Kerotie 길 끝, Aarniluosto)',
      'zh-CN': 'Kerotie 10, 99555 Luosto（Kerotie 路尽头，Aarniluosto）',
    },
    website: 'https://aarnikota.fi/en/',
  },
  {
    // Lähde https://santashotels.fi/en/restaurant/aurora-luosto/ · https://santashotels.fi/en/hotels/luosto-hotel-aurora/ (luettu 12.9.2026)
    // Do not publish "Mon-Sat 16-22, Sun closed" — that figure appears nowhere on the venue's or the
    // hotel's own pages. If hours are needed, get them by phone (+358 400 102 141) and record the
    // date. · Aukiolo lahteessa (ei kaannoskoneen kaavassa): ei annettu — the venue's own page has
    // an "Opening hours" heading with no times published; only "The kitchen will be closed 30 min
    // before the restaurant closing time"
    name: 'Restaurant Aurora',
    city: 'Luosto',
    address: "Luppokeino 1, 99555 Luosto (Santa's Hotel Aurora)",
    website: 'https://santashotels.fi/en/restaurant/aurora-luosto/',
  },
  {
    // Lähde https://www.laplandhotels.com/fi/hotellit-ja-kohteet/luosto/lapland-hotels-luostotunturi/kokoukset-ja-juhlat · https://www.laplandhotels.com/fi/hotellit-ja-kohteet/luosto/lapland-hotels-luostotunturi/tapahtumat (luettu 12.9.2026)
    // Not a walk-in bar: apart from ticketed theme and dance nights it is a booking-only function
    // restaurant. Do not print the hotel's street address as the restaurant's own — the hotel only
    // ever places it "noin 300 metrin päässä". · Aukiolo lahteessa (ei kaannoskoneen kaavassa): By
    // reservation only apart from theme nights and ticketed dances; public dance evenings run
    // roughly 19-01 or 20-01 on the listed dates · Hinta lahteessa: Dance-night tickets 15-20 EUR
    // (autumn 2026: 15 EUR on 5.9., 9.9. and 16.9.; 20 EUR on 12.9. and 14.9.)
    name: 'Keloravintola (Log Restaurant Kelo)',
    city: 'Luosto',
    address: '',
    addressLine: {
      en: 'About 300 m from Lapland Hotels Luostotunturi (Luostontie 1, 99555 Luosto)',
      fi: 'Noin 300 metrin päässä Lapland Hotels Luostotunturista (Luostontie 1, 99555 Luosto)',
      de: 'Etwa 300 m vom Lapland Hotels Luostotunturi (Luostontie 1, 99555 Luosto)',
      sv: 'Cirka 300 m från Lapland Hotels Luostotunturi (Luostontie 1, 99555 Luosto)',
      fr: 'À environ 300 m du Lapland Hotels Luostotunturi (Luostontie 1, 99555 Luosto)',
      it: 'A circa 300 m dal Lapland Hotels Luostotunturi (Luostontie 1, 99555 Luosto)',
      nl: 'Op ongeveer 300 m van Lapland Hotels Luostotunturi (Luostontie 1, 99555 Luosto)',
      es: 'A unos 300 m del Lapland Hotels Luostotunturi (Luostontie 1, 99555 Luosto)',
      'pt-BR': 'A cerca de 300 m do Lapland Hotels Luostotunturi (Luostontie 1, 99555 Luosto)',
      ja: 'Lapland Hotels Luostotunturiから約300 m（Luostontie 1, 99555 Luosto）',
      ko: 'Lapland Hotels Luostotunturi에서 약 300m (Luostontie 1, 99555 Luosto)',
      'zh-CN': '距 Lapland Hotels Luostotunturi 约 300 米（Luostontie 1, 99555 Luosto）',
    },
    website: 'https://www.laplandhotels.com/fi/hotellit-ja-kohteet/luosto/lapland-hotels-luostotunturi/kokoukset-ja-juhlat',
  },
  {
    // Lähde https://www.saariselanpanimo.com/ · https://laplandnorth.fi/en/restaurants/ (luettu 12.9.2026)
    // The pub's own site gives the hours, events and sauna prices but no drink prices. The street
    // address is printed in the site footer and matches the address on the destination site
    // laplandnorth.fi. The same premises also appear under the name "Saariselkä Inn" for
    // accommodation; that is the lodging side of the same address, not a second bar. · Aukiolo
    // lahteessa (ei kaannoskoneen kaavassa): Daily 14-02, Fri-Sat 14-03, kitchen daily 14-20:30 ·
    // Hinta lahteessa: Public sauna EUR 10 per person, towel rental EUR 5
    name: 'Local Pub Panimo Saariselkä',
    city: 'Saariselkä',
    address: 'Saariseläntie 10, 99830 Saariselkä',
    website: 'https://www.saariselanpanimo.com/',
  },
  {
    // Lähde https://hotellikultahippu.fi/ravintola-ja-yokerho/ ja etusivu (luettu 18.10.2026): Hotelli
    // Kultahippu, Petsamontie 1, 99800 Ivalo; ravintola ma–su 11–22 (12.4.–15.11.2026) ja 11–23
    // (16.11.2026–4.4.2027); lounasbuffet arkisin 11–15; "uudistunut yökerho" vain tapahtumailtoina.
    // 🔴 IVALOSSA, EI Saariselällä: Vesa 18.10.2026 halusi kohteen Saariselän alle selvällä Ivalo-
    // merkinnällä (Ivalossa ei ole omaa baarisivua, alaraja 4 kohdetta). Etäisyys tietä pitkin noin 30 km
    // POHJOISEEN (31–32 km, n. 25 min). Kuuluu Visit Inarille (kumppani). Kortin kuva: oma kuva
    // ravintolan takasta 20261012_120223; baaritiskin kuva 120148 hylätty (Minttu-juliste ja Fireball-
    // tiskimatot = väkevien mainontaa, alkoholilaki, sama syy kuin jääbaarin Minttu-banneri).
    name: 'Kultahippu Ivalo',
    city: 'Saariselkä',
    address: 'Petsamontie 1, 99800 Ivalo',
    website: 'https://hotellikultahippu.fi/ravintola-ja-yokerho/',
  },
  {
    // Lähde https://www.tulikuuma.fi/ravintolat/kaunis-jorma/ · https://www.facebook.com/kaunisjormasaariselka/ (luettu 12.9.2026)
    // Hours conflict between two of the venue's own channels: the opening-hours table on
    // tulikuuma.fi says Mon-Thu 14-24 (extendable to 02), Fri-Sat 14-02, Sun closed, while a
    // Facebook post embedded on that same page says Tue-Thu 16-24, Fri-Sat 16-02. I used the
    // official hours table. The venue writes its address as "Kiveliöntie 3, 99830 Inari" (Inari is
    // the municipality; postal code 99830 is Saariselkä). Operated by the Tulikuuma Kumpu restaurant
    // group, which hosts the venue's own page - there is no separate kaunisjorma domain. Do not
    // confuse with Kaunispään Huippu or with Restaurant Kaunis at Star Arctic Hotel. · Aukiolo
    // lahteessa: Mon-Thu 14-24, Fri-Sat 14-02, Sun closed · Hinta lahteessa: Soup lunch EUR 6.50
    // small, EUR 10.50 large
    name: 'Kaunis Jorma Saariselkä',
    city: 'Saariselkä',
    address: 'Kiveliöntie 3, 99830 Saariselkä',
    website: 'https://www.tulikuuma.fi/ravintolat/kaunis-jorma/',
  },
  {
    // Lähde https://wildernesshotels.fi/wilderness-hotel-kieppi/restaurant · https://laplandnorth.fi/en/company/kieppi-kitchen-bar/ (luettu 12.9.2026)
    // The à la carte and soup-lunch times published when read were tied to a specific autumn 2026
    // period; the bar hours (9-22:30) were listed without a date limit. Breakfast 7-10 is for hotel
    // guests only. · Aukiolo lahteessa (ei kaannoskoneen kaavassa): Daily bar 9-22:30, a la carte
    // 14-21:30 · Hinta lahteessa: Soup lunch EUR 14.90 per person
    name: 'Kieppi Kitchen & Bar',
    city: 'Saariselkä',
    address: 'Raitopolku 1, 99830 Saariselkä',
    website: 'https://wildernesshotels.fi/wilderness-hotel-kieppi/restaurant',
  },
  {
    // Lähde https://www.laplandhotels.com/en/hotels-and-destinations/saariselka/lapland-hotels-riekonlinna/restaurants · https://laplandnorth.fi/en/company/lobby-bar-takka/ (luettu 12.9.2026)
    // The hours page was headed "Open from 9.6.", i.e. these are the summer-2026 hours; the hotel
    // does not publish a separate winter table for the bar, so hours may differ in the ski season.
    // No drink prices are published. The bar has no page of its own - it sits on the hotel's
    // restaurants page together with Restaurant Linnansali. · Aukiolo lahteessa: Mon-Sun 15-22
    name: 'Lobby Bar Takka',
    city: 'Saariselkä',
    address: 'Saariseläntie 13, 99830 Saariselkä',
    website: 'https://www.laplandhotels.com/en/hotels-and-destinations/saariselka/lapland-hotels-riekonlinna/restaurants',
  },
  {
    // Lähde https://santashotels.fi/en/restaurant/pirtti-saariselka/ · https://laplandnorth.fi/en/company/restaurant-pirtti/ (luettu 12.9.2026)
    // Aukiolo poistettu: oma sivu jättää kentän tyhjäksi ja laplandnorth sanoo vain "open during
    // high seasons". Älä täytä aikoja Googlesta tai muusta aggregaattorista. · Aukiolo lahteessa (ei
    // kaannoskoneen kaavassa): ei annettu — oma sivu jättää "Restaurant opening hours:" -kentän
    // tyhjäksi; keittiö sulkeutuu 30 min ennen ravintolan sulkemista
    name: 'Restaurant Pirtti',
    city: 'Saariselkä',
    address: 'Lutontie 3, 99830 Saariselkä',
    website: 'https://santashotels.fi/en/restaurant/pirtti-saariselka/',
  },
  {
    // Lähde https://santashotels.fi/en/restaurant/siula-saariselka/ · https://laplandnorth.fi/en/company/restaurant-siula-santas-hotel-tunturi/ (luettu 12.9.2026)
    // Hours left empty: the venue's own page publishes none. The destination site laplandnorth.fi
    // adds that it seats 450 diners and holds up to 1,000 people for live music events, and that it
    // can be booked for private events; the hotel's own page does not repeat those figures. Do not
    // confuse with "Kauppakeskus Siula", a shopping centre at Kiveliöntie 8 in the same village.
    name: 'Restaurant Siula',
    city: 'Saariselkä',
    address: 'Lutontie 3, 99830 Saariselkä',
    website: 'https://santashotels.fi/en/restaurant/siula-saariselka/',
  },
  {
    // Lähde https://www.mettabaari.com/fi · https://www.mettabaari.com/fi/about (luettu 12.9.2026)
    // Osoite korjattu muotoon jonka oma sivu käyttää (Hirvaspirtti, ei katunumeroa). Kausi
    // 1.9.-30.4. lisätty. Poistettu lähteettömät väitteet: entinen Huskybaari, avaus kevät 2025,
    // pysyvä tanssisali + ulkotanssilava, karaoke kammi-ravintolassa, keitto. · Aukiolo lahteessa
    // (ei kaannoskoneen kaavassa): Daily 11-18, season 1 September - 30 April
    name: 'Mettäbaari',
    city: 'Saariselkä',
    address: 'Hirvaspirtti, 99830 Saariselkä',
    website: 'https://www.mettabaari.com/',
  },
  {
    // Lähde https://stararctichotel.com/restaurant-bar/ (luettu 12.9.2026)
    // Closed 20.4.-29.10.2026 per the hotel's own page, hence seasonal. The kitchen closes at 21:30;
    // the fireplace lounge is described as serving beverages all day, but no separate bar opening
    // hours are published. The bar itself is named only "Lounge Bar" - the venue name is Restaurant
    // Kaunis. Do not confuse with Kaunis Jorma Saariselkä (a separate pub at Kiveliöntie 3) or with
    // Kaunispään Huippu (the summit restaurant at Kaunispääntie 260). · Aukiolo lahteessa (ei
    // kaannoskoneen kaavassa): Daily lunch 13-15, dinner 17-23
    name: 'Restaurant Kaunis',
    city: 'Saariselkä',
    address: 'Ylämajantie 1, 99830 Saariselkä',
    website: 'https://stararctichotel.com/restaurant-bar/',
  },
  {
    // Lähde https://www.kaunispaanhuippu.fi/northern-lights-lounge/ (luettu 12.9.2026)
    // Kausi 6.11.2026-10.4.2027 lisätty aukiolokenttään ja seasonal=true — ilman sitä sivusto lupaa
    // syyskuussa baaria joka ei ole auki. Lapsihinnat lisätty. · Aukiolo lahteessa (ei kaannoskoneen
    // kaavassa): Wed and Sat 21-23:30, season 6 November 2026 - 10 April 2027 · Hinta lahteessa:
    // Ticket without transfers EUR 109 per adult, EUR 59 per child 4-14; with transfers EUR 129 per
    // adult, EUR 79 per child 4-14; free for under 4s
    name: 'Northern Lights Lounge',
    city: 'Saariselkä',
    address: 'Kaunispääntie 260, 99830 Saariselkä',
    website: 'https://www.kaunispaanhuippu.fi/northern-lights-lounge/',
  },
  {
    // Lähde https://www.kakslauttanen.fi/venues/igloo-bar · https://www.kakslauttanen.fi/venues (luettu 12.9.2026)
    // Kakslauttanen Arctic Resort was completely absent from the first pass even though its postal
    // address is 99830 Saariselkä. The resort sits outside Saariselkä village on Kiilopääntie —
    // decide whether laplandbars counts it as Saariselkä. No opening hours or drink prices on the
    // own site; seasonal=false is an assumption, the site states no season.
    name: 'Igloo Bar',
    city: 'Saariselkä',
    address: 'Kiilopääntie 9, 99830 Saariselkä',
    website: 'https://www.kakslauttanen.fi/venues/igloo-bar',
  },
  {
    // Lähde https://www.kakslauttanen.fi/restaurants/overview (luettu 12.9.2026)
    // Only the resort's restaurants overview page describes this bar; there is no dedicated page I
    // could load. No hours, no prices, and no statement about whether non-guests can visit. Same
    // postal area caveat as the Igloo Bar (9 km from the village).
    name: 'Piano Bar at East Village Restaurant',
    city: 'Saariselkä',
    address: 'Kiilopääntie 9, 99830 Saariselkä',
    website: 'https://www.kakslauttanen.fi/restaurants/overview',
  },
  {
    // Lähde https://majoituskuukkeli.fi/en/kuukkeli-shopping-center/bistro-cafe-kuukkeli/ (luettu 12.9.2026)
    // ADDRESS CONFLICT: the venue's own page gives Saariseläntie 1 (Kuukkeli Shopping Center), but a
    // third-party local listing (walttia.fi) places a 'Café Kuukkeli' in the Siula shopping centre
    // at Kiveliöntie 8, 2nd floor. Possibly two separate Kuukkeli cafés, or a listing that was not
    // updated after the original Kuukkeli burned down in early 2022. A full alcohol licence
    // ('A-oikeudet') is claimed only by third-party listings, not by the venue's own page — the own
    // page says only 'bar' and 'drinks'. Kitchen closes 20:30. Verify on site before publishing. ·
    // Aukiolo lahteessa (ei kaannoskoneen kaavassa): Daily 8-21 · Hinta lahteessa: Pizzas EUR
    // 14.80-22.50
    name: 'Bistro & Café Kuukkeli',
    city: 'Saariselkä',
    address: 'Saariseläntie 1, Kuukkeli Shopping Center, 99830 Saariselkä',
    website: 'https://majoituskuukkeli.fi/en/kuukkeli-shopping-center/bistro-cafe-kuukkeli/',
  },
  {
    // Lähde https://www.evaskori.fi/ · https://yllas.fi/ravintolat/joiku-pub/ (luettu 12.9.2026)
    // Poistettu vahvistamaton väite viikoittaisesta After Ski Partysta (to ja su 14–17) — ei omalla
    // sivulla eikä yllas.fi:llä. Julkaistut aukiolot ovat kampanjaluontoiset (5.–19.9.2026);
    // tarkista ennen talvikautta. · Aukiolo lahteessa (ei kaannoskoneen kaavassa): Päivätanssit
    // karaoken tahdissa 5.9.–19.9.2026 klo 14–02, joka päivä (oma sivu; talvikauden aukioloja ei
    // julkaistu). Viereinen Eväskori joka päivä 12–21, keittiö 20.30.
    name: 'Joiku Pub',
    city: 'Ylläs',
    address: 'Jakolantie 2, 95970 Äkäslompolo',
    website: 'https://www.evaskori.fi/',
  },
  {
    // Lähde https://yllas.fi/ravintolat/los-lompolos/ · https://www.visitfinland.com/en/product/7b9c3086-3eab-44b4-b042-f7502efb75d3/los-lompolos/ (luettu 12.9.2026)
    // Aukiolot ja kausi ovat Visit Finlandin datahubista (yrityksen itsensä syöttämä), eivät
    // yllas.fi:ltä — merkitse lähde. Yllas.fi:n listauksella ei ole aukioloja lainkaan. · Aukiolo
    // lahteessa (ei kaannoskoneen kaavassa): Wed–Sun 15–23, Mon and Tue closed (Visit Finland
    // datahub, provider Los Pois Oy). Not listed as available in May, June or October. · Hinta
    // lahteessa: 10–25 € (yllas.fi)
    name: 'Los Lompolos',
    city: 'Ylläs',
    address: 'Sivulantie 5e, 95970 Äkäslompolo',
    website: 'https://www.instagram.com/los_lompolos/',
  },
  {
    // Lähde https://miiluresort.fi/en/ · https://yllas.fi/ravintolat/miilu-bar-grill/ (luettu 12.9.2026)
    // Aukiolot ovat kausi-ikkuna 31.8.–17.10., ei ympärivuotinen aikataulu. Oman sivun ruokalista on
    // julkaisematonta paikkatäytettä — älä käytä hintoina. · Aukiolo lahteessa (ei kaannoskoneen
    // kaavassa): 31.8.–17.10.: Mon–Fri 14–21, Sat 15.30–21 (Sunday not listed on the venue's own
    // page). Winter-season hours not published.
    name: 'Miilu Bar & Grill',
    city: 'Ylläs',
    address: 'Rantasaarentie 3-5, 95980 Ylläsjärvi',
    website: 'https://miiluresort.fi/en/',
  },
  {
    // Lähde https://taigayllas.fi/ · https://ski.yllas.fi/en/services/slope-restaurants/ (luettu 12.9.2026)
    // Poistettu 'Taiga Kitchen event' ja 'all-ages live shows' — kumpaakaan ei löydy omalta sivulta
    // eikä hiihtokeskuksen rinneravintolasivulta. Sama puhelinnumero kuin Bistro Hissillä (+358 40
    // 718 1101). · Aukiolo lahteessa (ei kaannoskoneen kaavassa): Avoinna joka päivä (yllas.fi);
    // tarkkoja kellonaikoja ei julkaistu omalla sivulla. Auki ympäri vuoden (ski.yllas.fi).
    name: 'Taiga Ylläs',
    city: 'Ylläs',
    address: 'Vaeltajantie 2, 95980 Ylläsjärvi',
    website: 'https://taigayllas.fi/',
  },
  {
    // Lähde https://www.laplandhotels.com/en/ski-resorts/yllas-ski-resort/y1-restaurants · https://ski.yllas.fi/en/services/slope-restaurants/ (luettu 12.9.2026)
    // KAUSI: oma sivu sanoo 'Opening in November 2026'. Älä julkaise auki olevana ennen marraskuuta.
    // Vanha .html-osoite ohjautuu uuteen y1-restaurants-polkuun. · Aukiolo lahteessa (ei
    // kaannoskoneen kaavassa): Opening in November 2026 (venue's own page). Closed at the time of
    // checking, 12.9.2026.
    name: 'Y1 Ski Pub',
    city: 'Ylläs',
    address: 'Tunturintie 56, 95970 Äkäslompolo',
    website: 'https://www.laplandhotels.com/en/ski-resorts/yllas-ski-resort/y1-restaurants',
  },
  {
    // Lähde https://www.laplandhotels.com/en/hotels-and-destinations/yllas/lapland-hotels-akashotelli/restaurants · https://yllas.fi/ravintolat/takka-baari/ (luettu 12.9.2026)
    // Aukiolo on kausikohtainen (28.8.–26.9.2026), ei pysyvä. Koko hotellin ravintolapalvelut kiinni
    // 27.9.–20.11.2026. · Aukiolo lahteessa (ei kaannoskoneen kaavassa): 28.8.–26.9.2026: daily
    // 10–24, soup lunch 12–15. 27.9.–20.11.2026: the fireplace bar is closed. Winter-season hours
    // (from 20.11.2026) not yet published.
    name: 'Takka bar',
    city: 'Ylläs',
    address: 'Äkäsentie 10, 95970 Äkäslompolo',
    website: 'https://www.laplandhotels.com/en/hotels-and-destinations/yllas/lapland-hotels-akashotelli/restaurants',
  },
  {
    // Lähde https://www.laplandhotels.com/en/hotels-and-destinations/yllas/lapland-hotels-akashotelli/restaurants · https://yllas.fi/ravintolat/ravintola-pirtukirkko/ (luettu 12.9.2026)
    // Kausi: ravintolapalvelut kiinni 27.9.–20.11.2026. Julkaise aukiolo aina päivämäärävälin
    // kanssa. · Aukiolo lahteessa (ei kaannoskoneen kaavassa): 28.8.–26.9.2026: restaurant 17–01, à
    // la carte 17–22, dinner buffet 17–19; breakfast 7–10 (20.6.–27.9.2026). 27.9.–20.11.2026 the
    // restaurant is closed. Winter season 20.11.2026–2.5.2027.
    name: 'Ravintola Pirtukirkko',
    city: 'Ylläs',
    address: 'Äkäsentie 10, 95970 Äkäslompolo',
    website: 'https://www.laplandhotels.com/en/hotels-and-destinations/yllas/lapland-hotels-akashotelli/restaurants',
  },
  {
    // Lähde https://www.laplandhotels.com/en/hotels-and-destinations/yllas/lapland-hotels-saaga/restaurants · https://yllas.fi/ravintolat/lapland-hotels-saaga-ravintolat/ (luettu 12.9.2026)
    // Poistettu vahvistamaton väite suksilla sisäänkäynnistä kaikkiin kolmeen ravintolaan. Huomaa
    // hotellin oma ristiriita: bistron aukiolo on merkitty 26.9. asti, mutta kausitiedote sanoo
    // ravintolat kiinni jo 24.9. alkaen. · Aukiolo lahteessa (ei kaannoskoneen kaavassa):
    // 19.6.–26.9.2026: 16–22. From 24.9. to 14.11.2026 the hotel's restaurants are closed (hotel's
    // seasonal notice); winter season from mid-November.
    name: 'Bistro (Lapland Hotels Saaga)',
    city: 'Ylläs',
    address: 'Iso-Ylläksentie 42, 95980 Ylläsjärvi',
    website: 'https://www.laplandhotels.com/en/hotels-and-destinations/yllas/lapland-hotels-saaga/restaurants',
  },
  {
    // Lähde https://www.laplandhotels.com/en/hotels-and-destinations/yllas/lapland-hotels-yllaskaltio/restaurants · https://yllas.fi/ravintolat/lapland-hotels-yllaskaltion-ravintolat/ (luettu 12.9.2026)
    // Kellonaika 9–01.30 astuu voimaan vasta 30.11. — älä julkaise sitä nykyaukiolona. Poistettu
    // 'first floor' -tarkennus, jota lähde ei sano (vain 'next to the hotel reception'). · Aukiolo
    // lahteessa (ei kaannoskoneen kaavassa): Daily 9–01.30 from 30.11. onwards (hotel's own note).
    // 4.–25.9.2026: soup lunch served in the lobby bar 12–15, dinner buffet 17–19. · Hinta
    // lahteessa: Buffet lunch 14 €, dinner 34 €
    name: 'Lobby Bar (Lapland Hotels Ylläskaltio)',
    city: 'Ylläs',
    address: 'Sivulantie 7, 95970 Äkäslompolo',
    website: 'https://www.laplandhotels.com/en/hotels-and-destinations/yllas/lapland-hotels-yllaskaltio/restaurants',
  },
  {
    // Lähde https://hiyllas.fi/en/company/ski-pub-ala-asema/ · https://ski.yllas.fi/palvelut/rinneravintolat/ (luettu 12.9.2026)
    // Vaihdettu rikkinäinen Facebook-people-osoite hiyllas.fi:n yrityssivuun. Aukiolo 17–00 on
    // hiyllas.fi:ltä, ei paikan omalta sivulta — paikalla ei ole omaa verkkosivua. · Aukiolo
    // lahteessa (ei kaannoskoneen kaavassa): 17–00; during the winter season the pub opens earlier
    // in the day and the terrace is in use.
    name: 'Ski pub Ala-Asema',
    city: 'Ylläs',
    address: 'Iso-Ylläksentie 44, 95980 Ylläsjärvi',
    website: 'https://hiyllas.fi/en/company/ski-pub-ala-asema/',
  },
  {
    // Lähde https://yllas.fi/ravintolat/cafe-bar-routa/ · https://www.visitfinland.com/en/product/0bfb4e64-3872-4b64-87ec-c0b6228573e9/cafe-bar-routa/ (luettu 12.9.2026)
    // Poistettu Wikivoyage lähteistä (käyttäjien muokkaama wiki); hinta löytyy yllas.fi:ltä. Sulkee
    // klo 17 — ei iltapaikka. · Aukiolo lahteessa (ei kaannoskoneen kaavassa): Mon–Sat 9–17, Sun
    // 10–17 (Visit Finland datahub). Listed as open all twelve months. · Hinta lahteessa: 3–18 €
    // (yllas.fi)
    name: 'Cafe & Bar Routa',
    city: 'Ylläs',
    address: 'Sannanrannantie 3, 95970 Äkäslompolo',
    website: 'https://www.facebook.com/p/Cafe-Bar-Routa-100048855251558/',
  },
  {
    // Lähde https://yllas.fi/ravintolat/aurinkoravintola-yllas-3/ · https://ski.yllas.fi/en/services/slope-restaurants/ (luettu 12.9.2026)
    // KOHDE KORJATTU: Ylläsjärven puoli (95980), ei Äkäslompolo (95970) — hiihtokeskuksen oma sivu
    // listaa Aurinkon Ylläsjärven alueelle ja koordinaatit vahvistavat. Talvikausipaikka. · Aukiolo
    // lahteessa (ei kaannoskoneen kaavassa): Winter season only, open according to the ski lift
    // timetables. Closed outside the ski season.
    name: 'Aurinkoravintola Ylläs',
    city: 'Ylläs',
    address: 'Aurinkorinne, 95980 Ylläsjärvi',
    website: 'https://www.facebook.com/aurinkoravintola/',
  },
  {
    // Lähde https://bistrohissi.fi/ · https://ski.yllas.fi/palvelut/rinneravintolat/ (luettu 12.9.2026)
    // Talvikausipaikka (auki hissien käydessä). Pizzahinnat ovat väli 12,50–15,50 €, ei pelkkä
    // alaraja. Painottuu ruokaan; juomat mainitaan vain hiihtokeskuksen sivulla. · Aukiolo lahteessa
    // (ei kaannoskoneen kaavassa): Open when the lifts are running (winter season). Closed outside
    // the ski season. · Hinta lahteessa: Burgers 15.50–16.50 €, pizzas 12.50–15.50 €, salads 15 €,
    // kids' meal 7.50 €
    name: 'Bistro Hissi',
    city: 'Ylläs',
    address: 'Iso-Ylläksentie 44, 95980 Ylläsjärvi',
    website: 'https://bistrohissi.fi/',
  },
];

export interface IceBar {
  name: string;
  location: string;
  website?: string;
  stayQuery: string;
  staySid: string;
  /** Puuttuu, kun varattavaa tuotetta ei ole: silloin varausnappia ei näytetä. */
  visitGygProductPath?: string;
  visitSid: string;
}

export const iceBars: IceBar[] = [
  {
    name: 'SnowVillage IceBar',
    location: 'Lainio, Kittilä',
    // Verified from laplandhotels.com/…/snowvillage/ice-exhibition 2026-07-10:
    // ice bar is included in the exhibition ticket (hot drink or drink in an
    // ice shot glass); venue publishes prices seasonally.
    website: 'https://snowvillage.fi',
    // the lodging partner — the property ("Lapland Hotels Snow Village") does NOT
    // resolve in the lodging partner destination search (verified via Expedia
    // typeahead 2026-07-10, empty for every name variant) → use the
    // municipality so the search always returns results. Card label says
    // "book a room nearby", which this honestly is.
    stayQuery: 'Kittilä, Finland',
    staySid: 'icebar_snowvillage_lainio',
    // 🔴 Delisted, removed 2026-07-30. `yllas-snowvillage-ice-hotel-guided-tour-
    // with-transfer-t1108702` now redirects to the Yllasjarvi listing (HTTP 200,
    // valid-looking page) instead of the tour it names. No replacement exists.
    visitSid: 'icebar_visit_snowvillage',
  },
  {
    name: 'Arctic SnowHotel IceBar',
    location: 'Lehtojärvi, Rovaniemi',
    // Verified from arcticsnowhotel.fi/en/eat-drink/ice-bar/ 2026-07-10:
    // hours 11–22, season Dec 15 – Mar 31; no standalone bar fee — a Snowhotel
    // entrance ticket is required (overnight guests enter free).
    website: 'https://arcticsnowhotel.fi',
    // lodging partner listing name, verified EXACT_MATCH (hotelId 12689601,
    // Lehtoahontie 27) via Expedia typeahead 2026-07-10. The old
    // "Arctic SnowHotel, Rovaniemi, Finland" string geocoded to nothing
    // → the search page showed zero properties.
    stayQuery: 'Arctic SnowHotel & Glass Igloos',
    staySid: 'icebar_arctic_snowhotel',
    // 🔴 Delisted, removed 2026-07-30. Same product as the Arctic SnowHotel bar
    // row above: it redirects to the Rovaniemi listing rather than 404ing.
    visitSid: 'icebar_visit_arctic_snowhotel',
  },
  {
    name: 'Snowman World Ice Bar',
    location: 'Santa Claus Village, Rovaniemi',
    // Verified from snowmanworld.fi 2026-07-10: entry €35/person (under-2s
    // free), season Dec 6, 2026 – Mar 17, 2027; ice bar drinks purchased
    // separately at the bar.
    website: 'https://snowmanworld.fi',
    stayQuery: 'Santa Claus Village, Rovaniemi, Finland',
    staySid: 'icebar_snowman_world',
    // GYG product (verified 2026-05-02): Snowman World Entry Ticket
    visitGygProductPath: 'rovaniemi-l2653/entrance-ticket-to-snowman-world-in-santa-claus-village-t404948',
    visitSid: 'icebar_visit_snowman_world',
  },
];

/**
 * Menulinkki baarille (juoma- tai ruokalista) rekisteristä
 * `generated/bar-menus.json`. Jokainen rivi on kuitattu käsin: löytöskripti
 * ehdottaa, ihminen katsoo. 10/26 baarilla on linkki; lopuilla rekisterissä on
 * kirjattu syy.
 *
 * Avain on baarin nimestä johdettu slug, jossa skandit on TRANSLITEROITU
 * (ä→a, ö→o) eikä pudotettu — muuten "Pub Hölmölä" olisi `pub-h-lm-l`.
 */
const menuRegistry = barMenus as Record<string, {
  url?: string; kind?: string; title?: string; status?: string; reason?: string;
}>;

/**
 * Kaupunkien esitysjarjestys /bars-sivulla ja etusivun suodattimissa.
 *
 * 🔴 Vesa 12.9.2026: tama oli KASIN KIRJOITETTU nelja nimea, ja kun bars.ts
 * kasvoi 27:sta 84 kohteeseen, viisi kokonaista kylaa (Ruka, Pyha, Luosto,
 * Salla, Iso-Syote) jai listalta pois — data oli tiedostossa mutta 33 korttia
 * ei renderoitunyt kenellekaan. Puuttuva nimi ei anna virhetta.
 *
 * Siksi lista JOHDETAAN datasta: `CITY_ORDER` maaraa vain jarjestyksen, ja
 * tuntematon kaupunki paatyy silti loppuun. Uusi kohde nakyy sivulla heti kun
 * sen rivi on `bars`-taulukossa.
 */
const CITY_ORDER = ['Rovaniemi', 'Levi', 'Ylläs', 'Saariselkä', 'Ruka', 'Pyhä', 'Luosto', 'Salla', 'Iso-Syöte'];

export const cities: string[] = (() => {
  const present = new Set(bars.map((b) => b.city));
  const ordered = CITY_ORDER.filter((c) => present.has(c));
  const rest = [...present].filter((c) => !CITY_ORDER.includes(c)).sort();
  return [...ordered, ...rest];
})();

export function barSlug(name: string): string {
  return name.toLowerCase()
    .replace(/[äå]/g, 'a').replace(/ö/g, 'o').replace(/[éè]/g, 'e').replace(/ü/g, 'u')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Riittaa etta paikalla on nimi, jotta sama haku palvelee myos IceBar-tyyppia. */
export function menuFor(bar: { name: string }): { url: string; kind: 'page' | 'pdf' } | null {
  const m = menuRegistry[barSlug(bar.name)];
  if (!m?.url || (m.kind !== 'page' && m.kind !== 'pdf')) return null;
  return { url: m.url, kind: m.kind };
}

export function getFeaturedBars(): Bar[] {
  return bars.filter((b) => b.featured);
}
