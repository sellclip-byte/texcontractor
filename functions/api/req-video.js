// owner 12-22: request videos (up to ~2 min, shrunk in the browser) go to Cloudflare R2, not Supabase.
// Needs an R2 bucket bound to this Pages project as REQ_VIDEOS. Without it, GET says {ok:false} and the site hides the video button.
const SB = 'https://rryehtaskbjnfbodymjj.supabase.co';
const KEY = 'sb_publishable_10LgFmHximAplWyQXKNopw_2peqDb7r';
const MAX = 25 * 1024 * 1024;
const TYPES = { 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov' };
const j = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export async function onRequestGet({ env }) { return j({ ok: !!env.REQ_VIDEOS, max: MAX }); }

export async function onRequestPost({ request, env }) {
  if (!env.REQ_VIDEOS) return j({ error: 'Video upload is not available.' }, 503);
  const auth = request.headers.get('authorization') || '';
  if (!/^Bearer\s+\S+/.test(auth)) return j({ error: 'Please sign in.' }, 401);
  const u = await fetch(SB + '/auth/v1/user', { headers: { apikey: KEY, authorization: auth } });
  if (!u.ok) return j({ error: 'Please sign in again.' }, 401);
  const user = await u.json(); if (!user || !user.id) return j({ error: 'Please sign in again.' }, 401);
  const ct = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  const ext = TYPES[ct]; if (!ext) return j({ error: 'Use an MP4 or WebM video.' }, 415);
  const len = +(request.headers.get('content-length') || 0);
  if (!len || len > MAX) return j({ error: 'The video is too big. Keep it under 2 minutes.' }, 413);
  const body = await request.arrayBuffer();
  if (body.byteLength > MAX) return j({ error: 'The video is too big. Keep it under 2 minutes.' }, 413);
  const key = user.id + '/' + crypto.randomUUID() + '.' + ext;
  await env.REQ_VIDEOS.put(key, body, { httpMetadata: { contentType: ct }, customMetadata: { uid: user.id } });
  return j({ path: key });
}
