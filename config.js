// QueryReady settings that may change after deploy. No secrets belong in this file: it is public.
// proxy: the URL of the Cloudflare Worker that holds the OpenRouter key (see ai-proxy/README.md).
// Leave it empty to turn the AI writer off; the built-in question generator is then used.
window.QR_AI = {
  proxy: "https://queryready-ai.rivert2022.workers.dev"
};
