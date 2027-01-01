/** Viikkotiedon arvosanat rivien päälle. Heittää virheen, jos lähde on vajaa, jotta tiedosto ei muutu väärin. */
export function yhdistaArviot(vanhat, kuva) {
  const paiva = String(kuva?.generatedAt ?? '').slice(0, 10);
  if (!/^\d{4}-\d\d-\d\d$/.test(paiva) || Object.keys(kuva.places ?? {}).length < 100) throw new Error('lähde on vajaa');
  const muutokset = [];
  let loytyi = 0;
  const rivit = vanhat.map((r) => {
    const u = r.matched && r.placeId ? kuva.places[r.placeId] : undefined;
    if (!u || !(u.r >= 1 && u.r <= 5) || !(Number.isInteger(u.rc) && u.rc > 0)) return r;
    loytyi++;
    if ((r.fetchedAt ?? '') >= paiva) return r;
    if (u.r !== r.rating || u.rc !== r.reviewCount) muutokset.push(`${r.name}: ${r.rating} (${r.reviewCount}) -> ${u.r} (${u.rc})`);
    return { ...r, rating: u.r, reviewCount: u.rc, fetchedAt: paiva };
  });
  return { rivit, muutokset, loytyi };
}
