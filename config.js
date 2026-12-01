// QueryReady settings that may change after deploy. No secrets belong in this file: it is public.
// proxy: the URL of the Cloudflare Worker that holds the OpenRouter key (see ai-proxy/README.md).
// Leave it empty to turn the AI writer off; the built-in question generator is then used.
window.QR_AI = {
  proxy: "https://queryready-ai.rivert2022.workers.dev"
};
// Accounts (see supabase/README.md). url is the Supabase Project URL; anonKey is the public
// "anon" or "publishable" key, which is safe here because row-level security protects the data.
// NEVER put the service_role or secret key here. Leave both empty to turn accounts off.
window.QR_ACCOUNTS = {
  url: "https://hfwgpkejstzqqjplxivg.supabase.co",
  anonKey: "sb_publishable_oj8WeV5w22ebW4eG2_EZEA_UJF1IDjp"
};
