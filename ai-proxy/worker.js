// QueryReady AI proxy: a Cloudflare Worker that keeps the OpenRouter key secret.
// The website sends {model, messages, ...}; this Worker adds the key and forwards to OpenRouter.
// Set the key as a secret named OPENROUTER_API_KEY (Settings > Variables and Secrets). Never paste it here.
// Optional: bind a KV namespace as CACHE to reuse answers for identical requests (saves free quota).

const ALLOWED_ORIGINS = [
  "https://trivera22.github.io",
  "http://localhost:8000",
  "http://127.0.0.1:8000",
];
// Only free models, so the key can't be used to run up a bill.
const ALLOWED_MODELS = [
  "nvidia/nemotron-3.5-lightning:free",
  "nvidia/nemotron-3-ultra-550b-a55b:free",
  "nvidia/nemotron-3.5-super-vl:free",
];
const MAX_TOKENS = 8000;
const PER_IP_LIMIT = 8;            // requests per IP...
const PER_IP_WINDOW_MS = 10 * 60e3; // ...per 10 minutes (best effort, per Worker instance)
const CACHE_TTL_S = 7 * 24 * 3600;

const hits = new Map();

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}
function json(body, status, origin) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...cors(origin) } });
}
async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (!ALLOWED_ORIGINS.includes(origin)) return new Response("Forbidden", { status: 403 });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
    if (request.method !== "POST") return json({ error: { message: "POST only" } }, 405, origin);
    if (!env.OPENROUTER_API_KEY) return json({ error: { message: "The proxy has no OPENROUTER_API_KEY secret yet." } }, 500, origin);

    let body;
    try { body = await request.json(); } catch { return json({ error: { message: "Bad JSON" } }, 400, origin); }
    if (!ALLOWED_MODELS.includes(body.model)) return json({ error: { message: "Model not allowed" } }, 400, origin);
    if (!Array.isArray(body.messages) || JSON.stringify(body.messages).length > 40000) return json({ error: { message: "Bad messages" } }, 400, origin);
    const payload = {
      model: body.model,
      messages: body.messages.map(m => ({ role: m.role === "system" ? "system" : "user", content: String(m.content) })),
      temperature: Math.min(Math.max(Number(body.temperature) || 0.4, 0), 1),
      max_tokens: Math.min(Number(body.max_tokens) || MAX_TOKENS, MAX_TOKENS),
      // Lightning ignores "effort" and can spend every token thinking, so its reasoning is switched off.
      reasoning: body.model.includes("lightning") ? { enabled: false } : { effort: "low", exclude: true },
    };

    // Same dataset, same prompt: answer from the cache instead of spending free quota.
    const cacheKey = env.CACHE ? "q:" + (await sha256(JSON.stringify(payload))) : null;
    if (cacheKey) {
      const hit = await env.CACHE.get(cacheKey);
      if (hit) return new Response(hit, { headers: { "Content-Type": "application/json", "X-QR-Cache": "hit", ...cors(origin) } });
    }

    const ip = request.headers.get("CF-Connecting-IP") || "?";
    const now = Date.now(), recent = (hits.get(ip) || []).filter(t => now - t < PER_IP_WINDOW_MS);
    if (recent.length >= PER_IP_LIMIT) return json({ error: { message: "Too many AI requests from this connection. Try again in a few minutes." } }, 429, origin);
    recent.push(now); hits.set(ip, recent);

    const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://trivera22.github.io/queryready/",
        "X-Title": "QueryReady",
      },
      body: JSON.stringify(payload),
    });
    const text = await r.text();
    if (r.ok && cacheKey) {
      try { const d = JSON.parse(text); if (d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content) await env.CACHE.put(cacheKey, text, { expirationTtl: CACHE_TTL_S }); } catch {}
    }
    return new Response(text, { status: r.status, headers: { "Content-Type": "application/json", ...cors(origin) } });
  },
};
