import type { CSSProperties } from 'react';

// Uusi logo (Vesa 20.12.2026): kuva public/brand, virallinen kopio kansiosta Shared/brandi. Leveys / korkeus; koko ja keskilinja: index.css LV-LOGO.
const WM_STYLE = { '--lv-wm-s': 7.849 } as CSSProperties;

interface LogoProps {
  className?: string;
  light?: boolean;
  /** Navin sanamerkki: koko puhelin- ja tablettinavissa vapaan tilan mukaan (index.css LV-NAV-SANAMERKKI). */
  nav?: boolean;
}

/**
 * #LAPLANDBARS wordmark — LV brand signature.
 * Pattern per CLAUDE.md: # accent (amber) + LAPLAND (snow/white) + BARS (amber).
 */
export default function Logo({ className = '', light = false, nav = false }: LogoProps) {
  void light;
  return (
    <div className={`flex items-center ${className}`}>
      <span translate="no"
        className={`notranslate font-heading text-3xl tracking-wide leading-none ${nav ? ' lv-wm' : ''}`}
        data-lv-sanamerkki={nav ? '' : undefined}
        style={nav ? WM_STYLE : undefined}
      >
        {/* Virallinen logo kuvana, aina yhdellä rivillä (Vesa 20.12.2026). Teksti ruudunlukijalle ja hakukoneelle. */}
        <img src="/brand/laplandbars-tummalle.svg" alt="" width={1111} height={142} className="lv-merkki" draggable={false} />
        <span className="sr-only">#LAPLANDBARS</span>
      </span>
    </div>
  );
}
