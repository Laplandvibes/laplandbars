import test from 'node:test';
import assert from 'node:assert/strict';
import { yhdistaArviot } from './arviot.mjs';

const kuva = (oma, generatedAt = '2026-12-28T05:25:30.745Z') => ({ generatedAt, places: { ...Object.fromEntries(Array.from({ length: 120 }, (_, i) => [`x${i}`, { r: 4, rc: 1 }])), ...oma } });
const rivi = (x = {}) => ({ name: 'A', matched: true, placeId: 'a', rating: 4, reviewCount: 124, fetchedAt: '2026-09-09', ...x });

test('uusi luku ja lukupäivä viikkotiedoista', () => {
  const t = yhdistaArviot([rivi()], kuva({ a: { r: 3.9, rc: 126 } }));
  assert.deepEqual(t.rivit, [rivi({ rating: 3.9, reviewCount: 126, fetchedAt: '2026-12-28' })]);
  assert.equal(t.muutokset.length, 1);
});
test('puuttuva, arvosanaton ja epävarma paikka pitää vanhan luvun', () => {
  const r = [rivi(), rivi({ placeId: 'b' }), rivi({ placeId: 'c', matched: false })];
  assert.deepEqual(yhdistaArviot(r, kuva({ b: { w: [] }, c: { r: 5, rc: 9 } })).rivit, r);
});
test('tuoreempi rivi pysyy', () => {
  const r = [rivi({ fetchedAt: '2026-12-31' })];
  assert.deepEqual(yhdistaArviot(r, kuva({ a: { r: 1, rc: 1 } })).rivit, r);
});
test('vajaa lähde pysäyttää päivityksen', () => {
  assert.throws(() => yhdistaArviot([rivi()], { generatedAt: '2026-12-28T00:00:00Z', places: {} }));
  assert.throws(() => yhdistaArviot([rivi()], kuva({}, 'rikki')));
});
