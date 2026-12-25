import type { ReactNode } from 'react';
import type { KuvaNimi } from '../data/kuvat';
import Kuva from './Kuva';
import PageBreadcrumb from './PageBreadcrumb';

/**
 * Alasivun yläosa (SAANNOT 101, 113, 117, 121): puhelimella kuva ylhäällä ja teksti sen alla, tietokoneella valkoinen pyöristetty kortti,
 * jossa teksti on vasemmalla ja puhdas valokuva oikealla. Tekijä näkyy sivun lopussa (KuvienTekijat).
 */
export default function PageHero({ kuva, kohta, otsikko, johdanto, children }: { kuva: KuvaNimi; kohta?: string; otsikko: ReactNode; johdanto?: ReactNode; children?: ReactNode }) {
  return (
    <section className="lb-hero">
      <div className="ev-sisus">
        <div className="lb-hero-kortti">
          <div className="lb-hero-kuva">
            <Kuva nimi={kuva} sizes="(min-width: 1536px) 765px, (min-width: 1024px) 52vw, 100vw" tarkea kohta={kohta} />
          </div>
          <div className="lb-levy">
            <div className="lb-murut"><PageBreadcrumb /></div>
            <h1>{otsikko}</h1>
            {johdanto && <p className="lb-levy-johdanto">{johdanto}</p>}
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
