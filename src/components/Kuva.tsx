import { useLocale } from '../i18n/useLocale';
import { kuvatieto, type KuvaNimi } from '../data/kuvat';
import { localizeAlt } from '../data/photoAlts';
import { venuePhoto } from '../lib/venueImage';
import { bars } from '../data/bars';
import { KYLAT } from './heroKylat/data';
import { useKuvaaja } from './KuvienTekijat';

/** Oma tai vapaalla lisenssillä oleva valokuva (src/data/kuvat.ts). Kehyksen koko ja rajaus tulevat ympäröivästä luokasta. */
export default function Kuva({ nimi, sizes, tarkea = false, kohta }: { nimi: KuvaNimi; sizes: string; tarkea?: boolean; kohta?: string }) {
  const { locale } = useLocale();
  const k = kuvatieto(nimi);
  useKuvaaja({ avain: k.lahde || `oma:${nimi}`, paikka: k.paikka, tekija: k.tekija, lahde: k.lahde, lisenssi: k.lisenssi, lisenssiUrl: k.lisenssiUrl });
  return (
    <picture>
      <source type="image/avif" srcSet={k.avif} sizes={sizes} />
      <source type="image/webp" srcSet={k.webp} sizes={sizes} />
      <img
        src={k.src}
        alt={k.alt ? localizeAlt(k.alt, locale) : (k.paikka ?? '')}
        width={k.w}
        height={k.h}
        loading={tarkea ? 'eager' : 'lazy'}
        fetchPriority={tarkea ? 'high' : undefined}
        decoding="async"
        style={kohta ? { objectPosition: kohta } : undefined}
      />
    </picture>
  );
}

/** Baarin oma, hyväksytty kuva (venue-images.runtime.json). Ei mitään, jos kuvaa ei ole: korttiin ei laiteta vierasta kuvaa. */
export function BaarinKuva({ nimi }: { nimi: string }) {
  const k = venuePhoto(nimi);
  useKuvaaja(k ? { avain: k.src, paikka: baariJaPaikka(nimi), tekija: k.credit, lahde: k.sourceUrl || undefined } : null);
  if (!k) return null;
  return (
    <div className="ev-kortti-kuva">
      <img src={k.src} alt={nimi} width={k.width} height={k.height} loading="lazy" decoding="async" />
    </div>
  );
}

/** "Bar Kaappi, Ylläs": baarin nimi ja paikkakunta tekijätietoihin ja kuvan tekstivastineeseen. */
function baariJaPaikka(nimi: string) {
  const city = bars.find((b) => b.name === nimi)?.city;
  return city && !nimi.includes(city) ? `${nimi}, ${city}` : nimi;
}

/** Omat isot kuvat baareista. Muilla paikkakunnilla kuva on baarin oma (heroKylat/data.ts kuvaBaari). */
const OMA: Record<string, KuvaNimi> = { Rovaniemi: 'rovaniemi', Levi: 'levi', Saariselkä: 'saariselka' };

/**
 * Paikkakunnan kuva luettelossa ja laatoissa: aina kyseisen paikkakunnan baarista, ei rinteestä tai tiestä (Hero 25.12.2026).
 * Etusivulla kuva on aina baarin oma, koska omat isot kuvat ovat jo yläosassa.
 */
export function PaikanKuva({ city, sizes, etusivu = false }: { city: string; sizes: string; etusivu?: boolean }) {
  const oma = etusivu ? undefined : OMA[city];
  const nimi = KYLAT.find((k) => k.city === city)?.kuvaBaari ?? '';
  const k = oma ? null : venuePhoto(nimi);
  useKuvaaja(k ? { avain: k.src, paikka: baariJaPaikka(nimi), tekija: k.credit, lahde: k.sourceUrl || undefined } : null);
  if (oma) return <Kuva nimi={oma} sizes={sizes} />;
  if (!k) return null;
  return <img src={k.src} alt={baariJaPaikka(nimi)} width={k.width} height={k.height} loading="lazy" decoding="async" />;
}
