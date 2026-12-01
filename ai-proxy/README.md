# QueryReady AI proxy (Cloudflare Worker)

The website is public, so the OpenRouter key can't live in its code. This small Worker holds the key as a Cloudflare secret, adds it to each request and forwards it to OpenRouter. It only allows the free Nemotron models, only answers requests from the QueryReady site, limits each visitor to 8 requests per 10 minutes, and can cache answers.

## Set it up (about 5 minutes, free)

1. Sign in at https://dash.cloudflare.com (a free account is fine).
2. Go to **Compute (Workers) > Workers & Pages > Create > Create Worker** (start from "Hello World"). Name it `queryready-ai` and click **Deploy**.
3. Click **Edit code**, delete everything, paste the contents of `worker.js` from this folder, and click **Deploy**.
4. Go back to the Worker and open **Settings > Variables and Secrets > Add**. Choose type **Secret**, name it `OPENROUTER_API_KEY`, paste your OpenRouter key as the value, and click **Deploy**.
5. Copy the Worker's URL from its overview page. It looks like `https://queryready-ai.<your-subdomain>.workers.dev`.
6. Put that URL in `config.js` at the root of the site: `proxy: "https://queryready-ai.<your-subdomain>.workers.dev"`. Then commit and push.

## Optional: reuse answers (saves free quota)

Go to **Storage & Databases > KV > Create** and name it `queryready-ai-cache`. Then open the Worker and go to **Settings > Bindings > Add > KV namespace**. Set the variable name to `CACHE`, pick that namespace, and deploy. Identical requests (the same dataset loaded again) are then answered from the cache for 7 days.

## Limits

Cloudflare's free plan allows 100,000 Worker requests a day. The real limit is OpenRouter's free-model quota, about 50 requests a day on an account that never bought credits, or 1,000 a day after a one-time $10 credit purchase. Check openrouter.ai for current numbers. Each press of the "Add AI questions" button uses one request; loading a dataset uses none. When the quota runs out, the built-in questions still work as usual.
