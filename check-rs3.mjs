import fs from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const read=k=>JSON.parse(fs.readFileSync('public/rs3/'+k+'.json'))
const q=read('quests'),basic=read('basic'),skills=read('skills'),names=new Set(q.map(x=>x[0])),items=read('Items')
assert.equal(q.length,288)
assert.equal(names.size,q.length)
assert.equal(skills.length,29)
assert.equal(basic.inv[120],80618654)
for(const s of skills){
 assert(basic.caps[s[0]]&&s.length===8&&s.every(Boolean))
 assert(fs.existsSync('public/rs3/icons/'+s[0]+'.png'))
}
for(const t of q){
 assert(t[3]&&t[4]&&t[13]&&t[14])
 for(const [,ids] of t[18]||[])assert(ids.every(i=>items[i]))
}
assert.equal(new Set(basic.timeline.flat()).size,287)
assert(basic.timeline.flat().every(s=>names.has(s)))
for(const p of read('powers'))assert(fs.existsSync('public/'+p[3]))
const script=fs.readFileSync('public/rs3/app.js','utf8')
const ctx={basic};vm.runInNewContext(script.slice(script.indexOf('function xp('),script.indexOf('function guideList(')),ctx)
assert.equal(ctx.xp('Attack',99),13034431)
assert.equal(ctx.xp('Invention',6),5126)
const src=fs.readFileSync('worker.mjs','utf8').split('export async function player')[0]
const mock=async u=>Response.json(u.includes('playerData')?{skills:{attack:{level:12}},quests:{1:{title:"Cook's Assistant",status:'COMPLETED'}}}:{4151:{price:70208}})
const {rs3api}=vm.runInNewContext(src+';({rs3api})',{Response,fetch:mock,AbortController,setTimeout,clearTimeout})
const call=q=>rs3api(new URL('https://example.com/api/rs3/'+q))
assert.equal((await (await call('player?name=Test')).json()).skills.attack.level,12)
assert.equal((await (await call('price?id=4151')).json()).price,70208)
assert.equal((await call('player?name=!!!')).status,400)
console.log('RS3 data, links, XP tables, icons and API fixtures passed')

const landing = fs.readFileSync('public/index.html', 'utf8')
const redirect = new vm.Script(landing.match(/<script>([^<]*scape\.game[^<]*)<\/script>/)[1])
for (const [hash, game, expected] of [['', 'rs3', 'rs3.html'], ['#home', 'rs3', null], ['', 'osrs', null]]) {
  let target = null
  redirect.runInNewContext({
    location: {hash, replace(url) { target = url }},
    localStorage: {getItem: () => game}
  })
  assert.equal(target, expected)
}
