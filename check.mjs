import vm from 'node:vm'
import fs from 'node:fs'
import assert from 'node:assert/strict'
let els={},document={querySelector:s=>s==="#ulist"?null:els[s]??={}}
vm.runInNewContext(['api-config','data','guides','lab','journey','trail','routes','catalog','sprites','unlocks','updates','atlas','guide-data','intros','voices','season','expansion','media','field','tutorials','collections-data','collections','lore-data','npc-lore','lore','portal'].map(n=>fs.readFileSync('public/'+n+'.js','utf8').split('window.onhashchange=')[0]).join('\n;\n')+`
assert.equal(companions.length,83)
assert.equal(feats.length,1147)
assert.equal(new Set(collectionIndex().map(z=>z[0])).size,1232)
for(const z of companions){assert(z[5] && z[6]);for(const q of z[8])assert(byQuest.has(norm(q)),q); for(const ext of [".png",".webp"])assert(faceExists("pets/"+z[0]+ext));assert(showPet(z).includes("How to obtain"))}
for(const z of feats){assert(z[4] && z[6] && featTiers[z[2]],z[0]);assert(showFeat(z).includes("How to complete"));for(const q of z[7])assert(byQuest.has(norm(q)),q)}
assert.equal(Object.keys(worldLore.quest).length,192)
assert.equal(Object.keys(worldLore.skills).length,24)
assert(fullRoute.every(q=>worldLore.quest[q.name]?.length>60))
assert(skills.every(([n])=>worldLore.skills[n][0].length>=4))
const zanik=peopleRows.find(r=>r[0]==='Zanik')
atlasState.lands=landsRows;atlasState.npcs=peopleRows;atlasState.starts={}
const originalProgress=progress
progress={}
const sealed=expandedNPC(zanik)
assert(sealed.includes('Locked') && !sealed.includes('drilling machine') && !sealed.includes('The wider story'))
progress={[byQuest.get(norm('Death to the Dorgeshuun')).id]:2}
const unsealed=expandedNPC(zanik)
assert(unsealed.includes('Unlocked') && unsealed.includes('drilling machine'))
assert(!unsealed.includes('tied to the railway line'))
// All biographies have a source revision; the Effigy secret requires both quests.
assert.equal(Object.keys(npcChronicles).length,peopleRows.length)
assert(peopleRows.every(row=>npcChronicles[row[0]]?.source[1]>0))
const effigy=peopleRows.find(row=>row[0]==='Effigy')
progress={}
assert(expandedNPC(effigy).includes('life essence')&&!expandedNPC(effigy).includes('frightens the three'))
progress={[byQuest.get(norm('Tower of Life')).id]:2}
let tower=expandedNPC(effigy)
assert(tower.includes('Homunculus')&&tower.includes('frightens the three')&&!tower.includes('converted into a museum'))
progress={...progress,[byQuest.get(norm('Making History')).id]:2}
assert(expandedNPC(effigy).includes('converted into a museum'))
assert(expandedNPC(effigy).includes('npcs/Homunculus'))
assert(!expandedNPC(effigy).includes('The wider story'))
// Render every profile with permanent quest chapters unlocked, including
// source names containing apostrophes, punctuation and Unicode.
progress=Object.fromEntries(fullRoute.map(q=>[q.id,2]))
for(const row of peopleRows){
 const rendered=expandedNPC(row)
 assert(rendered.includes('OSRS Wiki contributors'),row[0])
 assert(!rendered.includes('undefined'),row[0])
 assert(!rendered.includes('The wider story'),row[0])
}

progress=originalProgress
assert(expandedLand(landsRows.find(r=>r[0]==='Lumbridge')).includes('History and identity'))
assert(skillLorePanel('Sailing').includes('January 2027') && skillLorePanel('Sailing').includes('Diving apparatus'))
// Every skill and each new Sailing panel is initially collapsed.
for (const [name] of skills){
 const html=training(skills.find(s=>s[0]===name))
 assert(!/<details[^>]*\bopen(?:\s|=|>)/i.test(skillLorePanel(name)),name+' lore opens by default')
 assert(!/<details[^>]*\bopen(?:\s|=|>)/i.test(fieldNotes(name)),name+' tips open by default')
 assert(html.includes('class="volume skillLore"'))
}
assert(!/<details[^>]*\bopen(?:\s|=|>)/i.test(sailingExtras()))
// Preserve a search during same-section navigation, clear it on exit.
resetAtlasSearch('npcs')
atlasFilters.npcs={term:'Zanik',filter:'With unlocked lore',p:3}
resetAtlasSearch('npcs')
assert.equal(atlasFilters.npcs.term,'Zanik')
resetAtlasSearch('skills')
assert.equal(atlasFilters.npcs.term,'')
assert.equal(atlasFilters.npcs.p,0)
assert.equal(atlasFilters.npcs.filter,'With unlocked lore')
resetAtlasSearch('npcs')
assert.equal(atlasFilters.npcs.term,'')
resetAtlasSearch('lands')
atlasFilters.lands={term:'Lumbridge',filter:'',p:2}
resetAtlasSearch('items')
assert.equal(atlasFilters.lands.term,'')
assert.equal(atlasFilters.lands.p,0)
resetAtlasSearch('home')

assert.equal(questData.length,192)
assert.equal(fullRoute.length,192)
assert.equal(new Set(fullRoute.map(x=>x.description)).size,192)
assert(fullRoute.every(x=>x.description?.length>35))
assert.equal(new Set(Object.values(questVoices).map(x=>x[1])).size,192)
for(const x of fullRoute){
 const [speaker,line,pic]=questVoices[x.name]
 assert(speaker&&line&&line.split(/ +/).length<=25)
 if(pic)assert(faceExists(pic),pic)
 assert(questVoice(x.name).includes('Transcript'))
}
assert(activeSeason(christmas26,Date.UTC(2026,11,27)))
assert(!activeSeason(christmas26,Date.UTC(2027,0,14)))
assert(!activeSeason(christmas26,Date.UTC(2026,10,30)))
assert(faceExists('faces/0.png'))
assert.equal(new Set(fullRoute.map(x=>x.id)).size,192)
assert.equal(arcs.length*16,fullRoute.length)
assert(q.every(z=>byQuest.get(norm(z.name)).id===z.id))
let runningPoints=0
for(const x of fullRoute){
 assert(x.start,x.name)
 for(const n of x.needs)assert(byQuest.get(norm(n)).i<x.i,x.name+' requires '+n)
 for(const [k,l] of x.levels)if(k==='Quest')assert(+l<=runningPoints,x.name)
 runningPoints+=x.qp
}
assert.equal(runningPoints,357)
for(const name of Object.values(aliases))assert(locations[name],name)
for(const name of Object.keys(caverns))assert(mapView(name).includes('api/maps/'),name)
for(const [n,p,txt,steps] of raids){
 assert(locations[p],n)
 for(const [h,t,i] of steps)assert(h&&t&&(i==null||footage[i]),h)
}
assert(workshop.Cooking.some(([lv,n])=>n==='Cooked karambwan'&&lv===30))
assert(spot('Seers’ Village rooftops').includes('Rooftop_Course'))
const oldProgress=progress
progress=Object.fromEntries(fullRoute.map(x=>[x.id,2]))
assert.equal(snapshot().qp,357)
assert(!snapshot().next)
progress=oldProgress
assert.equal(questData.reduce((total,row)=>total+Number(row[4]),0),357)
assert.equal(abilities.Magic.length,197)
assert.equal(abilities.Prayer.length,32)
for (const list of Object.values(abilities)){
 assert.equal(new Set(list.map(z=>norm(z.name))).size,list.length)
 for(const z of list){
 assert(!symbolFor(z).includes('undefined')&&!castingCost(z).includes('undefined'),z.name)
 assert(z.level>=1&&z.level<=99&&z.effect&&!z.effect.includes('undefined'),z.name)
 assert(z.seconds||z.book&&(z.runes||z.xp===0),z.name)
 for(const t of z.quests)assert(questData.some(row=>row[0]===t),t)
 }
}
assert.equal(levelXP(99),13034431)
let tests=0,count=0
for(let skill of skills){
 for(const task of firstSteps[skill[0]]){assert(task.steps.length>=3);if(task.image)assert(footage[26+Number(task.image)]);for(const id of task.items.split(",").filter(Boolean))assert(starterItems[id])}
const [n,b]=skill,r=routes[n]
assert(r,n);assert(training(skill).includes(spot(skill[6])),n);assert(!training(skill).includes('undefined'),n)
count+=r.rows.length
for(const z of r.rows)assert(z.where&&z.how&&z.lo&&z.hi,n)
for(let i=n==='Hitpoints'?10:1;i<=99;i++){
const rows=r.rows.filter(z=>i>=z.lo&&i<=z.hi)
assert(rows.length,n+i);if(!b.includes('*'))assert(rows.some(z=>!z.member),n+i)
tests++
}
$('#readLevel').value=50;$('#readLevel').validity={valid:true};$('#rangeFilter').value='all'
setupGuide(n);assert(!$('#methods').innerHTML.includes('undefined'),n)
}
console.log({tests,count})
`,{console,assert,peopleRows:JSON.parse(fs.readFileSync('public/people.json')),landsRows:JSON.parse(fs.readFileSync('public/lands.json')),isGerman:false,germanLabels:{},itemWords:{},faceExists:p=>fs.existsSync('public/'+p),document,localStorage:{},location:{hash:''}})
const json=name=>JSON.parse(fs.readFileSync('public/'+name+'.json'))
const people=json('people'),goods=json('goods'),lands=json('lands'),starts=json('starts')
assert.equal(new Set(goods.map(a=>a[0])).size,goods.length)
assert.equal(new Set(lands.map(a=>a[0])).size,lands.length)
for(const name of Object.keys(starts))assert(people.some(a=>a[4].some(c=>c[0]===name)),name)
for(const p of people)for(const [title,story] of p[4])assert(title&&story,p[0])
const sources=Object.assign({},...Array.from({length:64},(_,i)=>json('methods/'+i)))
assert(sources[2349].r.some(r=>r[1].some(m=>m[0]==='Copper ore')))
assert(sources[1944].g.length&&sources[1944].d.length&&sources[1944].s.length)
assert(sources[207].f.some(r=>r[2]==='Ranarr seed'))
console.log({lands:lands.length,people:people.length,items:goods.length,methods:Object.keys(sources).length})
const portraits=json('portraits'), ids=new Set(goods.map(a=>a[0]))
assert(people.every(([name])=>/\.(png|webp)$/i.test(portraits[name])), 'NPC portrait inventory')
const terminology=fs.readFileSync('public/lexicon.js','utf8')
const words=JSON.parse(terminology.split('const itemWords=')[1])
assert(Object.values(words).every(id=>ids.has(id)))
assert.equal(words['charged amulet of glory'],1712)
assert.equal(words['bronze salvaging hook'],32206)
assert.equal(words['air rune'],556)
assert.equal(words['mind rune'],558)
const locale=JSON.parse(terminology.split('const itemWords=')[0].split('const germanUI=')[1])
for(const line of fs.readFileSync('public/tutorials.js','utf8').split(String.fromCharCode(96))[1].trim().split('\n')){
 const [,title,,,a,b,c]=line.split('|')
 for(const phrase of [title,a,b,c])assert(locale[phrase],phrase)
}
console.log({portraits:Object.keys(portraits).length,itemTerms:Object.keys(words).length,german:Object.keys(json('de')).length+Object.keys(locale).length})
