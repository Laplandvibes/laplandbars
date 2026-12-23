import type { Evasteasetukset } from './shared/evasteet/asetukset';

/** Sivuston laplandbars.com evästeasetukset. Kaikki muu evästelipusta on verkoston yhteistä (src/shared/evasteet). */
export const EVASTEET: Evasteasetukset = {
  avain: 'laplandbars_cookie_consent',
  ryhmat: [{ tunnus: 'analytics' }, { tunnus: 'marketing' }],
  kaytanto: '/cookie-policy',
  domain: 'laplandbars.com',
  palvelut: {
    googleAnalytics: 'G-J2BM00D0X7',
    getYourGuide: 'VRMKD7N',
  },
};
