import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const read=k=>JSON.parse(fs.readFileSync('public/rs3/'+k+'.json','utf8'))
const app=fs.readFileSync('public/rs3/app.js','utf8')
const ctx={loadGuide:read,assert,console,URL,localStorage:{getItem(){return null},setItem(){}},document:{querySelector(){return null}},fs}
const tests=`
skills=loadGuide('skills');quests=loadGuide('quests');basic=loadGuide('basic');shots=loadGuide('shots');media=loadGuide('media');people=loadGuide('NPCs');actions=loadGuide('powers')
regions=loadGuide('places');lands=loadGuide('Lands');training=loadGuide('training');field=loadGuide('encounters');vault=loadGuide('Items');walks=loadGuide('questGuides');sprites=loadGuide('sprites');dungeonRows=loadGuide('Dungeons');itemData=loadGuide('supply')
bestiary={Bosses:loadGuide('Bosses'),Dungeons:dungeonRows};refs();itemNames=vault.map(x=>x[0])
chapters=basic.timeline.map(list=>list.map(n=>quests.find(q=>q[0]===n)).filter(Boolean))
chapters[0].unshift(...quests.filter(q=>!chapters.flat().includes(q)))
for(const r of people){
 assert(r[2][0]&&npcCard(r).includes('tally'))
 assert(implementation(r))
}
function implementation(r){return biography(r).includes('Profile')}
assert(christmas(Date.parse('2026-12-28')).includes('Angelo'))
assert.equal(christmas(Date.parse('2027-01-04')),'')
assert(npcCard(people[51]).includes('0/3'))
p.quests[norm("Cook's Assistant")]='COMPLETED'
assert(npcCard(people[51]).includes('1/3'))
assert(biography(people[51]).includes('Franizzard'))
p.quests={}
for(const r of people)for(const q of Object.keys(r[6]))p.quests[norm(q)]='COMPLETED'
for(const r of people)assert(!biography(r).includes('class="gate"'))
p.quests={}
assert.equal(walks.length,quests.length)
for(const [i,q] of quests.entries()){
 const g=walks[i]
 assert(g.quote&&g.steps.length&&g.rewards.length,q[0])
 const view=journal(q,i)
 assert(view.includes('Walkthrough')&&view.includes('data-mark'),q[0])
 assert(fs.existsSync('public/rs3/places/'+locationFor(q)+'.webp'))
}
for(const k of ['Lands','Pets']){
 const rows=loadGuide(k),extra=loadGuide(k==='Pets'?'companions':'atlas')
 assert.equal(rows.length,extra.length)
 rows.forEach((r,i)=>{
  const d=extra[i]
  assert(d.intro && (d.obtain||d.travel).length,r[0])
  for(const src of [d.image,d.map].filter(Boolean))assert(fs.existsSync('public/'+src),src)
  assert(folioPage(k,r,i,d).includes(k==='Pets'?'How to obtain':'Getting there'))
 })
}
const unlocks=loadGuide('unlocks')
for(const [k] of skills)assert(past[k]&&unlocks[k].length,k)
for(const r of actions)assert(!/NaN|undefined/.test(ability(r)),r[0])
for(const [k,rows] of Object.entries(bestiary)){
 assert.equal(rows.length,field[k].length)
 for(const [i,r] of rows.entries()){
  const g=field[k][i]
  assert(g.intro&&g.mechanics.length&&g.travel.length,r[0])
  for(const src of [g.image,g.map].filter(Boolean))assert(fs.existsSync('public/'+src),src)
  assert(fieldPage(k,r,i).includes('How to get there'))
 }
}
for(const [k] of skills){
 sub=k;assert(skillsPage().includes('Beginner tutorial'))
 assert(fs.existsSync('public/rs3/shots/'+shots[k][0]))
 const t=training[k]
 for(let i=k==='Constitution'?10:1;i<=basic.caps[k];i++)assert(t.routes.some(([lo,hi,,,m])=>lo<=i&&i<=hi&&(!m||i>t.free)),k+' '+i)
}
for(const i of Object.keys(itemData))assert(inventoryPage(+i).includes('Grand Exchange'))
for(const i of sprites.split(',').filter(Boolean))assert(fs.existsSync('public/rs3/bags/'+Math.floor(i/400)+'.webp'))
console.log('Validated quests, skill routes, encounter pages, maps, local item details and image references')
`
vm.runInNewContext(app.slice(0,app.indexOf('const snow='))+tests,ctx,{timeout:60000})
