// Build the existing API and use Cloudflare's static asset hosting for public/.
import './build.mjs'
import {readFileSync, writeFileSync} from 'node:fs'

const bundle = readFileSync('dist/server/index.js', 'utf8')
const boundary = bundle.lastIndexOf('\nconst files=')
if (boundary < 0 || !bundle.includes('export default {async fetch(')) {
  throw new Error('ScapeJourney build format changed. Check build.mjs before deploying.')
}
const api = bundle.slice(0, boundary)
  .replace('export async function player(', 'async function player(')
  .replace('export default {async fetch(', 'const backend = {async fetch(')
writeFileSync('dist/cloudflare.mjs', api + `
const files = {}
const pagesOrigin = "https://serhiirudenkoepk.github.io"
export default {
  async fetch(request) {
    const isApi = new URL(request.url).pathname.startsWith('/api/')
    const origin = request.headers.get('Origin')
    const allow = isApi && origin === pagesOrigin
    const cors = {
      'Access-Control-Allow-Origin': pagesOrigin,
      'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
      'Vary': 'Origin'
    }
    if (request.method === 'OPTIONS' && allow) {
      return new Response(null, {status:204, headers:cors})
    }
    let response
    try {
      response = await backend.fetch(request)
    } catch (error) {
      console.error('ScapeJourney API error', error)
      response = Response.json({error:'Upstream unavailable'}, {status:503})
    }
    if (!isApi) return response
    const headers = new Headers(response.headers)
    headers.append('Vary', 'Origin')
    if (allow) for (const [k,v] of Object.entries(cors)) if (k !== 'Vary') headers.set(k,v)
    return new Response(response.body, {
      status: response.status, statusText: response.statusText, headers
    })
  }
}
`)
