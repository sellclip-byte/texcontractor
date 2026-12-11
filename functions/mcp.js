// ProsRing MCP endpoint (owner 12-11): https://prosring.com/mcp -> Supabase edge function prosring-mcp (read-only, no phone numbers)
const UP = 'https://rryehtaskbjnfbodymjj.supabase.co/functions/v1/prosring-mcp';
export async function onRequest({ request }) {
  const h = new Headers();
  for (const k of ['content-type', 'accept', 'mcp-session-id', 'mcp-protocol-version']) { const v = request.headers.get(k); if (v) h.set(k, v); }
  const init = { method: request.method, headers: h };
  if (request.method === 'POST') init.body = await request.text();
  const r = await fetch(UP, init);
  const out = new Headers(r.headers);
  out.set('Access-Control-Allow-Origin', '*');
  return new Response(r.body, { status: r.status, headers: out });
}
