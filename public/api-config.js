// Set this to your deployed Cloudflare Worker origin. Do not include /api or a path.
// Example format: https://scapejourney.YOUR-SUBDOMAIN.workers.dev
const SCAPEJOURNEY_API = "https://scapejourney.sergeyrudenkoepk.workers.dev";
const onGitHubPages = typeof location !== 'undefined' && location.hostname === 'serhiirudenkoepk.github.io';
function apiUrl(path) {
  return (onGitHubPages ? SCAPEJOURNEY_API.replace(/\/+$/, '') : '') + path;
}
