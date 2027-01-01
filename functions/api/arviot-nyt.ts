/**
 * /api/arviot-nyt: Googlen arvosana ja arvostelujen määrä tämän sivuston baareille sovelluksen viikkotiedoista (1.1.2027).
 * Malli: laplanddiningin /api/ravintolat-nyt.
 *
 *  - Lähde: https://app.laplandvibes.com/data/openhours.json, staattinen tiedosto, joka päivittyy kerran viikossa. Tämä funktio ei kutsu
 *    Googlea eikä sovelluksen maksullisia päätepisteitä.
 *  - Vain tämän sivuston paikat (generated/venue-ratings.json, placeId). Paikka, jota viikkotiedoissa ei ole, puuttuu vastauksesta,
 *    ja sivu näyttää sille tiedoston luvun.
 *
 * Reunavälimuisti 1 h, selain 30 min. Ei vastausta lähteeltä ⇒ 502 no-store, ja sivu näyttää tiedoston luvut.
 */
import paikat from '../../src/data/generated/venue-ratings.json';

const LAHDE = 'https://app.laplandvibes.com/data/openhours.json';
const AIKARAJA_MS = 8_000;
const SELAIN_S = 1800;
const REUNA_S = 3600;

interface Tilannekuva { generatedAt: string; places: Record<string, { r?: number; rc?: number }> }

const OMAT = new Set((paikat as Array<{ placeId?: string }>).flatMap((p) => (p.placeId ? [p.placeId] : [])));

function vastaa(body: unknown, status: number, cacheControl: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cacheControl },
  });
}

function reunaValimuisti(): Cache | undefined {
  return typeof caches === 'undefined' ? undefined : (caches as unknown as { default?: Cache }).default;
}

export const onRequestGet: PagesFunction = async (context) => {
  const avain = new Request(`${new URL(context.request.url).origin}/api/arviot-nyt`);
  const valimuisti = reunaValimuisti();
  if (valimuisti) {
    try {
      const osuma = await valimuisti.match(avain);
      if (osuma) return vastaa(await osuma.json(), 200, `public, max-age=${SELAIN_S}`);
    } catch { /* välimuisti on vain nopeutus */ }
  }

  let kuva: Tilannekuva | null = null;
  try {
    const res = await fetch(LAHDE, { signal: AbortSignal.timeout(AIKARAJA_MS), headers: { accept: 'application/json' } });
    if (res.ok) kuva = (await res.json()) as Tilannekuva;
  } catch { kuva = null; }
  if (!kuva || !kuva.places || typeof kuva.generatedAt !== 'string') return vastaa({ virhe: 'lähde ei vastannut' }, 502, 'no-store');

  const places: Record<string, { r: number; rc: number }> = {};
  for (const [id, p] of Object.entries(kuva.places)) {
    if (OMAT.has(id) && typeof p.r === 'number' && typeof p.rc === 'number' && p.rc > 0) places[id] = { r: p.r, rc: p.rc };
  }
  const body = { generatedAt: kuva.generatedAt, places };
  if (valimuisti) context.waitUntil(valimuisti.put(avain, vastaa(body, 200, `public, max-age=${REUNA_S}`)).catch(() => {}));
  return vastaa(body, 200, `public, max-age=${SELAIN_S}`);
};
