import { useLocale } from '../i18n/useLocale';
import { kuvatieto, type KuvaNimi } from '../data/kuvat';
import { localizeAlt } from '../data/photoAlts';
import { venuePhoto } from '../lib/venueImage';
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
  useKuvaaja(k ? { avain: k.src, paikka: nimi, tekija: k.credit, lahde: k.sourceUrl || undefined } : null);
  if (!k) return null;
  return (
    <div className="ev-kortti-kuva">
      <img src={k.src} alt={nimi} width={k.width} height={k.height} loading="lazy" decoding="async" />
    </div>
  );
}
