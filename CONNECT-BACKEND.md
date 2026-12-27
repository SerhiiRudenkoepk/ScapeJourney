# Connect GitHub Pages to the ScapeJourney API

GitHub Pages serves the handbook from [public/](https://serhiirudenkoepk.github.io/ScapeJourney/public/). The root index.html redirects visitors there. Nickname lookups need the backend.

1. Push the updated files to main, including public/api-config.js, cloudflare-build.mjs and wrangler.jsonc.
2. In [Cloudflare Workers & Pages](https://dash.cloudflare.com/), connect the GitHub repository as a Worker. Choose main, the repository root, and the name scapejourney. Build with `node cloudflare-build.mjs` and deploy with `npx wrangler deploy`.
3. Open the deployed Worker URL. Try **Sync player** there first. The Worker serves the handbook and API together. For a direct check, append `/api/player?name=Zezima` to its origin and look for a nonempty skills array. WikiSync quest data is optional and may be missing.
4. In public/api-config.js set SCAPEJOURNEY_API to the actual HTTPS Worker origin without /api. Push the change and wait for GitHub Pages to redeploy. Test **Sync player** on GitHub Pages.

The Worker allows cross-origin browser reads from https://serhiirudenkoepk.github.io. If you change the Pages domain, update both public/api-config.js and cloudflare-build.mjs. Never put Cloudflare credentials in public files.

Run `node check.mjs` and `node check-player.mjs` locally. The player test builds the Worker and uses simulated upstream responses.
