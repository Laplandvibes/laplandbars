import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

/**
 * Hakukoneelle ei merkitä arvosanoja (Hero 1.1.2027). Luvut ovat Googlesta, ja Googlen ohje kieltää merkitsemästä toisten sivustojen
 * arvosanoja omiksi: developers.google.com/search/docs/appearance/structured-data/review-snippet. Korteissa arvosanat saavat näkyä.
 */
const JUURI = fileURLToPath(new URL('../../', import.meta.url));
const KIELLETTY = /aggregateRating|ratingValue|['"]Review['"]/i;
let vite, lista, arviot;

before(async () => {
  vite = await createServer({ root: JUURI, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } });
  const { bars } = await vite.ssrLoadModule('/src/data/bars.ts');
  const { barItemList } = await vite.ssrLoadModule('/src/lib/barSchema.ts');
  lista = barItemList('Baarit', bars);
  arviot = JSON.parse(readFileSync(`${JUURI}src/data/generated/venue-ratings.json`, 'utf8'));
});
after(() => vite?.close());

test('baarien hakukonetiedoissa ei ole arvosanoja', () => {
  assert.ok(lista.itemListElement.length > 50);
  assert.doesNotMatch(JSON.stringify(lista), KIELLETTY);
});
test('karttalinkki jää jokaiselle baarille, jolla se on', () => {
  const kartat = Object.fromEntries(lista.itemListElement.filter((x) => x.item.hasMap).map((x) => [x.item.name, x.item.hasMap]));
  const odotus = Object.fromEntries(arviot.filter((r) => r.mapsUri && lista.itemListElement.some((x) => x.item.name === r.name)).map((r) => [r.name, r.mapsUri]));
  assert.ok(Object.keys(odotus).length > 10);
  assert.deepEqual(kartat, odotus);
});
test('arvosanamerkintää ei ole missään sivuston koodissa', () => {
  const osumat = ['src', 'functions', 'scripts'].flatMap((k) => readdirSync(`${JUURI}${k}`, { recursive: true }).map((f) => `${k}/${f}`))
    .filter((f) => /\.(tsx?|m?js|html)$/.test(f) && !f.endsWith('.test.mjs') && /aggregateRating/i.test(readFileSync(JUURI + f, 'utf8')));
  assert.deepEqual(osumat, []);
});
