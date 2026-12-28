import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const body=['catalog','guides','lexicon','collections-data','collections','relic-data','relic'].map(name=>fs.readFileSync('public/'+name+'.js','utf8')).join('\n;\n')
const prayers=fs.readFileSync('public/unlocks.js','utf8').split('const spellQuests')[0]
const context={assert,console,URL,localStorage:{getItem(k){return this[k]},setItem(k,v){this[k]=v}},isGerman:false,germanLabels:{}}
vm.runInNewContext(prayers+';const skillDE=new Proxy({}, {get:(_,key)=>germanUI[key]||key});'+body+';this.rr=Krilliscape',context)
const {deck,match,practice,ids,score,total}=context.rr
for(const q of deck){
 assert(q.answers.length>=5&&q.src&&q.prompt.every(Boolean)&&q.note.every(Boolean))
 for(const t of [1,5])assert(q.answers.some(a=>a.tier===t),q.prompt[0])
 q.answers.forEach((a,i)=>{
  for(const name of [a.name,...a.aliases].filter(Boolean))assert.equal(match(q,name.toUpperCase()),i,q.prompt[0]+' '+name)
 })
}
for(let i=0;i<365;i++){
 const day=new Date(Date.UTC(2026,11,27+i)).toISOString().slice(0,10)
 const route=ids(day)
 assert.deepEqual(ids(day),route)
 for(const path of [route,practice()]){
  assert.equal(new Set(path).size,8)
  for(const t of [1,5])assert.equal(total({ids:path,hits:path.map(id=>deck[id].answers.findIndex(a=>a.tier===t))}),160*t)
 }
}
console.log(deck.length,'prompts',new Set(deck.flatMap(q=>q.answers.map(a=>a.name))).size,'distinct answers')
let now=Date.now(),timer
const field={focus(){},select(){},value:''},form={elements:{answer:field}}
const dummy={style:{setProperty(){}},dataset:{},classList:{toggle(){}}}
const root={querySelector:s=>s==='form'?(page.innerHTML.includes('id="rrForm"')?form:null):dummy,querySelectorAll:()=>[],getBoundingClientRect:()=>({top:30})}
const page={querySelector:()=>root}
Object.assign(context,{esc:String,window:{matchMedia:()=>({matches:true})},Date:class extends Date{static now(){return now}},document:{querySelector:()=>page,getElementById:()=>dummy},clearInterval(){timer=null},setInterval(fn){timer=fn;return 1}})
const press=a=>root.onclick({target:{closest:()=>({dataset:{rr:a}})}})
context.rr.show()
press('daily')
const saveKey=Object.keys(context.localStorage).find(x=>x.startsWith("scape.krill"))
const read=()=>JSON.parse(context.localStorage[saveKey])
function submit(value){field.value=value;form.onsubmit({preventDefault(){}})}
submit('definitely not an answer');assert.equal(read().hits.length,0)
submit(deck[read().ids[0]].answers.find(a=>a.tier===5).name)
assert.equal(total(read()),100)
assert(page.innerHTML.includes('New gear'))
press('next')
now+=26000
timer()
assert.equal(read().hits[1],-1)
context.rr.unmount()
context.rr.show()
press('daily')
assert.equal(read().at,1)
press('next')
for(let i=2;i<8;i++){press('skip');press('next')}
assert(page.innerHTML.includes('100 pts / 800'))
console.log('Daily expiry, answer lock, armour, resume and summary passed')
