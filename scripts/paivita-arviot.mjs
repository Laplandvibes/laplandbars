#!/usr/bin/env node
/**
 * Googlen arvosanat ja arvostelumäärät sovelluksen viikkotiedoista tiedostoon src/data/generated/venue-ratings.json (1.1.2027).
 * Ajetaan jokaisen rakennuksen alussa, jotta sivun ensimmäinen luku on sama kuin /api/arviot-nyt antaa. Maksuton, ei kutsu Googlea.
 *
 * Paikka, jota viikkotiedoissa ei ole, pitää vanhan lukunsa ja lukupäivänsä. Jos lähde ei vastaa tai se on vajaa, tiedosto jää ennalleen
 * ja rakennus jatkuu. Lippu --tarkista näyttää muutokset, mutta ei kirjoita.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { yhdistaArviot } from './lib/arviot.mjs';

const TIEDOSTO = fileURLToPath(new URL('../src/data/generated/venue-ratings.json', import.meta.url));
const LAHDE = 'https://app.laplandvibes.com/data/openhours.json';

try {
  const res = await fetch(LAHDE, { signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const teksti = readFileSync(TIEDOSTO, 'utf8');
  const { rivit, muutokset, loytyi } = yhdistaArviot(JSON.parse(teksti), await res.json());
  const uusi = JSON.stringify(rivit, null, 2) + (teksti.endsWith('\n') ? '\n' : '');
  if (!process.argv.includes('--tarkista') && uusi !== teksti.replace(/\r\n/g, '\n')) writeFileSync(TIEDOSTO, uusi);
  for (const m of muutokset) console.log(`  ${m}`);
  console.log(`[arviot] viikkotiedoissa ${loytyi}/${rivit.length} paikkaa, lukuja muuttui ${muutokset.length}`);
} catch (e) {
  console.warn(`[arviot] viikkotietoja ei saatu (${e.message}), tiedoston luvut jäävät voimaan`);
}
