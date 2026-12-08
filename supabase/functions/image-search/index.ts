// Supabase Edge Function: image-search
// Takes {q} from a signed-in user and returns Google Images results via Serper (https://serper.dev).
// The API key stays here as the secret SERPER_KEY and never reaches the browser.
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/json',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const { q } = await req.json();
    const term = String(q || '').trim().slice(0, 120);
    if (term.length < 3) return new Response('[]', { headers: cors });
    const r = await fetch('https://google.serper.dev/images', {
      method: 'POST',
      headers: { 'X-API-KEY': Deno.env.get('SERPER_KEY') ?? '', 'Content-Type': 'application/json' },
      body: JSON.stringify({ q: term, num: 20 }),
    });
    if (!r.ok) return new Response('[]', { headers: cors });
    const d = await r.json();
    const out = (d.images || []).slice(0, 20).map((x: any) => ({
      title: x.title || '',
      img: x.thumbnailUrl || x.imageUrl,
      full: x.imageUrl,
      site: x.source || x.domain || '',
    }));
    return new Response(JSON.stringify(out), { headers: cors });
  } catch (_e) {
    return new Response('[]', { headers: cors });
  }
});
