import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import './cloudflare-build.mjs'

const {default:worker} = await import('./dist/cloudflare.mjs')
const origin = 'https://serhiirudenkoepk.github.io'
const config = readFileSync('public/api-config.js','utf8')
const endpoint = 'https://example.workers.dev'
const configured = config.replace(/const SCAPEJOURNEY_API = .*?;/, 'const SCAPEJOURNEY_API = "'+endpoint+'";')
const url = hostname => vm.runInNewContext(configured+"\napiUrl('/api/player?name=Test_User')",{location:{hostname}})
assert.equal(url('localhost'), '/api/player?name=Test_User')
const target = url(new URL(origin).hostname)
assert.equal(target, endpoint+'/api/player?name=Test_User')
const lookup = (path,source=origin) => worker.fetch(new Request(path,{headers:{Origin:source}}))
const original = globalThis.fetch
try {
 const requests = []
 globalThis.fetch = async address => {
  requests.push(address)
  return address.includes('hiscore_oldschool')
   ? Response.json({skills:[{name:'Attack',level:12}]})
   : new Response(null,{status:404})
 }
 const result = await lookup(target)
 assert.equal(result.headers.get('Access-Control-Allow-Origin'),origin)
 const data = await result.json()
 assert.equal(data.skills[0].level,12)
 assert.equal(data.wikiError,404)
 assert.equal(requests.length,2)
 assert.ok(requests.every(address=>address.includes('Test%20User')))
 const invalid = await lookup(endpoint+'/api/player?name=', 'https://example.org')
 assert.equal(invalid.status,400)
 assert.equal(invalid.headers.get('Access-Control-Allow-Origin'),null)
 assert.equal(requests.length,2)
 console.log('Player routing, name encoding, partial sync and CORS passed')
} finally {
 globalThis.fetch = original
}
