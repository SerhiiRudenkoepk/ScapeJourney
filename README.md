# ScapeJourney

The repository contains both Old School RuneScape and RuneScape 3. Extract the archive at the repository root, alongside the existing .git folder. Keep your local Git history. Generated dist files are ignored.

## Local preview

Use Node.js 22 or newer and run `node start.mjs`. Open http://127.0.0.1:4173/ for Old School or http://127.0.0.1:4173/rs3.html for RuneScape 3.

## Deployment

The existing Cloudflare Workers integration uses the repository root, build command `node cloudflare-build.mjs` and deploy command `npx wrangler deploy`. The build creates dist/cloudflare.mjs. Wrangler serves the public directory and routes API calls to the Worker.

GitHub Pages can serve the repository root. The root index redirects to public/. Both editions use public/api-config.js to reach the configured Cloudflare Worker on GitHub Pages. On other hosts both expect a same-origin API.

## Checks

Run `npm test` from the repository root. Player tests use mock responses and do not require a live account.

## Credits

Independent fan project by Serhii Rudenko. RuneScape and Old School RuneScape game imagery and dialogue © Jagex Ltd. Adapted wiki data, maps and text © RuneScape Wiki and Old School RuneScape Wiki contributors under CC BY-NC-SA 3.0 where applicable. See the in-site source pages and individual guide links for credits.
