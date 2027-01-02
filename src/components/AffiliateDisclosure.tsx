import type { Locale } from '../i18n/config';
import { MAINOSMERKINTA } from '../shared/mainosmerkinta';

/**
 * Lyhyt merkintä mainoslinkeistä 12 kielellä (säännöt 63 ja 144): palkkiosta ei kerrota sivulla, se on käyttöehdoissa. Merkintä on sivun lopussa
 * ennen kuvien tekijöitä (KuvienTekijat.tsx) jokaisella sivulla, jolla on mainoslinkki. Linkeissä on lisäksi rel="sponsored nofollow noopener".
 */
export const KUMPPANIT = Object.fromEntries(
  Object.entries(MAINOSMERKINTA).map(([kieli, m]) => [kieli, m.sivulla]),
) as Record<Locale, string>;
