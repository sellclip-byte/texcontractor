// owner 12-22: serves request videos from the R2 bucket bound as REQ_VIDEOS (supports Range so phones can play/seek)
export async function onRequestGet({ request, env, params }) {
  if (!env.REQ_VIDEOS) return new Response('Not available', { status: 503 });
  const key = (Array.isArray(params.path) ? params.path : [params.path]).join('/');
  if (!/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(mp4|webm|mov)$/i.test(key)) return new Response('Not found', { status: 404 });
  const rh = request.headers.get('range');
  let range;
  if (rh) { const m = /^bytes=(\d*)-(\d*)$/.exec(rh.trim()); if (m) { if (m[1] === '') range = { suffix: +m[2] }; else range = m[2] === '' ? { offset: +m[1] } : { offset: +m[1], length: +m[2] - +m[1] + 1 }; } }
  const obj = await env.REQ_VIDEOS.get(key, range ? { range } : undefined);
  if (!obj) return new Response('Not found', { status: 404 });
  const h = new Headers(); obj.writeHttpMetadata(h);
  h.set('accept-ranges', 'bytes'); h.set('cache-control', 'public, max-age=604800'); h.set('etag', obj.httpEtag);
  if (range && obj.range) {
    const off = obj.range.offset ?? (obj.size - obj.range.length), ln = obj.range.length ?? (obj.size - off);
    h.set('content-range', 'bytes ' + off + '-' + (off + ln - 1) + '/' + obj.size); h.set('content-length', String(ln));
    return new Response(obj.body, { status: 206, headers: h });
  }
  h.set('content-length', String(obj.size));
  return new Response(obj.body, { status: 200, headers: h });
}
