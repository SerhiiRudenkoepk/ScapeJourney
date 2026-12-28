const Krilliscape=(()=>{
const topics=[['Lore','Legenden'],['Adventures','Abenteuer'],['History','Geschichte'],['Community','Community'],['Handbook','Handbuch']]
const deck=krillDeck(), N=8
const en=(a,b)=>isGerman?b:a, local=pair=>pair[Number(isGerman)]
const today=()=>new Date().toISOString().slice(0,10)
const key=d=>'scape.krill.v1.'+d
let run=null,interval=0;let frame=0
function get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const clean=s=>String(s||'').trim().toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(the|a|an|clan)\s+/,'').replace(/\b(iii|ii|i)$/,(s)=>s.length).replace(/&/g,'and').replace(/[^a-z0-9]/g,'')
function match(q,s){
 const v=clean(s)
 if(!v)return -1
 return q.answers.findIndex(a=>[a.name,...a.aliases].some(x=>clean(x)===v))
}

const places=['Lumbridge','Varrock','Falador','Draynor','Port Sarim','Al Kharid','Wizards’ Tower','Ice Mountain','Goblin Village']
const ranks=[['',''],['Common','Häufig'],['Uncommon','Ungewöhnlich'],['Rare','Selten'],['Very rare','Sehr selten'],['Legendary','Legendär']]
const armour=['Adventurer','Bronze','Steel','Mithril','Adamant','Rune','Dragon','Barrows']
const kit=z=>z===0?en('Adventurer','Abenteurer'):armour[Math.min(z,7)]
const zone=m=>Math.min(8,Math.floor(m/90))
function order(random){
 const remaining=deck.map((_,i)=>i),out=[]
 // Start wide, then mix lore, history and community with different handbook subjects.
 for(const group of [4,0,4,1,3,4,2,4]){
  const choices=remaining.filter(i=>deck[i].group===group&&(!out.length?deck[i].answers.length>=15:true))
  const id=choices[Math.floor(random()*choices.length)]
  out.push(id)
  const names=new Set(deck[id].answers.map(a=>a.name))
  for(let i=remaining.length-1;i>=0;i--)if(deck[remaining[i]].group===group&&deck[remaining[i]].answers.some(a=>names.has(a.name)))remaining.splice(i,1)
 }
 return out
}
function ids(day){
 let seed=Date.parse(day+'T00:00:00Z')/86400000
 for(let i=0;i<5;i++)seed=(Math.imul(seed,1664525)+1013904223)>>>0
 return order(()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296})
}
const practice=()=>order(Math.random)
const hit=(r,i)=>deck[r.ids[i]].answers[r.hits[i]]
const score=(r,i)=>(hit(r,i)?.tier||0)*20
const total=r=>r.ids.reduce((s,_,i)=>s+score(r,i),0)
const keep=()=>save(key(run.day||'practice'),run)
function read(k){
 const r=get(key(k))
 return r&&Array.isArray(r.ids)&&r.ids.length===N&&r.ids.every(id=>deck[id])&&Array.isArray(r.hits)&&r.hits.every((j,i)=>j===-1||deck[r.ids[i]]?.answers[j])&&Number.isInteger(r.at)&&r.at>=0&&r.at<=N&&r.hits.length===r.at+Number(r.review)&&r.hits.length<=N?r:null
}
function clearTick(){clearInterval(interval);interval=0;if(frame)cancelAnimationFrame(frame);frame=0}
function unmount(){clearTick();run=null}
const btn=(a,t,c='')=>'<button type="button" class="'+c+'" data-rr="'+a+'">'+t+'</button>'
const pts=m=>m+' '+en('pts','Pkt.')
const clock=()=>Math.max(0,Math.ceil((run.until-Date.now())/1000))
function stage(){
 return '<div class="krView"><div class="krWorld">'+places.map((p,i)=>{
 const n=1+Math.floor(Math.max(i-1,0)/4)
 return '<div style="left:'+i*100+'%;--land:url('+(i?'regions'+n+'.webp':'road.png')+');--ice:url(winter'+n+'.webp);--y:'+(i?.3+((i-1)%4)*33.13:0)+'%" class="krLand '+(!i?'krStart':i===5?'krSand':'')+'"></div>'
 }).join('')+'</div><div class="krHud"><span id="krPlace"></span><strong id="krGold"></strong></div><div class="krMan"><i></i><b></b></div><div class="krCall"></div></div><div class="krTrail">'+places.map((p,i)=>'<span title="'+p+' · '+i*90+' m"><i></i><small>'+p+'</small></span>').join('')+'</div>'
}
function paint(root,distance,gain=0,moving=false){
 const find=s=>root.querySelector(s),z=zone(distance),a=Math.min(z,7)
 const x=distance/90
 // The camera catches up as each new landscape arrives.
 const fraction=x-z,hero=.12+.74*fraction
 const camera=z===8?8:z+fraction-.32*Math.sin(Math.PI*fraction)
 const pos=z===8?hero:hero+.26*fraction-camera+z
 find('.krWorld').style.transform='translate3d('+(-100*camera)+'%,0,0)'
 const man=find('.krMan')
 man.style.left=100*pos+'%'
 man.style.setProperty('--pos',(a%4*100/3)+'% '+(a>3?100:0)+'%')
 man.classList.toggle('krMoving',moving)
 if(man.dataset.kit!==String(a)){
  if(man.dataset.kit&&man.animate)man.animate([{filter:'brightness(4) drop-shadow(0 0 16px gold)'},{filter:'none'}],600)
  man.dataset.kit=a
  find('#krPlace').textContent=places[z]+' · '+kit(z)
 }
 if(z===8)find('#krPlace').textContent=places[z]+' · '+kit(z)
 find('#krGold').textContent=Math.floor(distance)+' m · '+pts(Math.floor(distance))
 find('.krTrail').style.setProperty('--pct',Math.min(100,distance/7.2)+'%')
 root.querySelectorAll('.krTrail span').forEach((el,i)=>el.classList.toggle('krHere',i<=z))
 root.querySelectorAll('.krScale span').forEach((el,i)=>el.classList.toggle('krLit',gain>=(i+1)*20))
 if(moving||gain){
  const call=find('.krCall')
  call.dataset.rank=Math.floor(gain/20)
  call.textContent=(gain>=20?local(ranks[Math.floor(gain/20)])+'  ·  ':'')+'+'+Math.floor(gain)+' m'
 }
}
const scale=()=>'<div class="krScale">'+ranks.slice(1).map((pair,i)=>'<span data-rank="'+(i+1)+'">'+local(pair)+'<b>+'+20*(i+1)+'</b></span>').join('')+'</div>'
function intro(){
 const daily=read(today()),last=read('practice')
 return '<div class="krBody"><h2>'+en('How far can one answer take you?','Wie weit bringt dich eine Antwort?')+'</h2><p>'+en('Eight prompts. Your first accepted answer locks in. Think beyond the obvious to run farther and upgrade your armour every 90 metres.','Acht Fragen. Die erste gültige Antwort zählt. Ungewöhnliche Antworten bringen dich weiter. Alle 90 Meter verbessert sich deine Rüstung.')+'</p><div class="krActions">'+btn('daily',daily?.at===N?en('Daily results','Tagesergebnis'):daily?en('Resume daily','Tagesrunde fortsetzen'):en('Play daily · 25s','Tagesrunde · 25 s'),'krMain')+btn('practice',en('Practice · untimed','Training · ohne Zeitlimit'))+(last&&last.at<N?btn('resume',en('Resume practice','Weiterüben')):'')+'</div><small>'+en('1 point = 1 metre. Rarity is estimated by category, not live player statistics. Daily reset at midnight UTC.','1 Punkt = 1 Meter. Seltenheit wird pro Kategorie geschätzt. Keine Live-Spielerdaten. Neue Runde um Mitternacht UTC.')+'</small></div>'
}
function answers(q,j){
 const href=q.src.startsWith('https://')?q.src:'https://oldschool.runescape.wiki/w/'+encodeURIComponent(q.src.replaceAll(' ','_')).replaceAll('%2F','/').replaceAll('%3A',':')
 return '<div class="krNotes"><details><summary>'+en('Compare answers','Antworten vergleichen')+' ('+q.answers.length+')</summary><ul>'+[...q.answers].sort((a,b)=>b.tier-a.tier).map(a=>'<li>'+(q.answers[j]===a?'✓ ':'')+esc(a.name)+' <b>+'+a.tier*20+'</b></li>').join('')+'</ul></details><p>'+esc(local(q.note))+' <a target="_blank" rel="noopener noreferrer" href="'+esc(href)+'">'+en('Source','Quelle')+' ↗</a></p></div>'
}

function board(moving){
 const r=run,i=r.at,q=deck[r.ids[i]],a=hit(r,i),m=score(r,i),z=zone(total(r))
 const rare=a?'<strong data-rank="'+a.tier+'">'+local(ranks[a.tier])+' · +'+pts(m)+'</strong>':''
 return '<div class="krBody"><div class="krStatus">'+btn('home','← '+en('Camp','Lager'))+'<b>'+(r.day?en('Daily','Tagesrunde'):en('Practice','Training'))+' · '+(i+1)+' / 8 · '+local(topics[q.group])+'</b>'+(!r.review&&r.day?'<time id="krClock">'+clock()+' s</time>':'')+'</div><h2>'+esc(local(q.prompt))+'</h2>'+
 (moving?'<div class="krActions"><b>'+esc(a.name)+' …</b>'+btn('instant',en('Skip animation','Animation überspringen'))+'</div>':
 r.review?'<div class="krActions" role="status"><div class="krAnswer">'+(a?esc(a.name)+' '+rare:en('No answer · 0 pts','Keine Antwort · 0 Pkt.'))+(z>zone(total(r)-m)?'<small>✦ '+places[z]+(z<8?' · '+en('New gear','Neue Ausrüstung')+' — '+kit(z):' · '+en('Final village','Letztes Dorf'))+'</small>':'')+'</div>'+btn('next',i===N-1?en('Results','Ergebnis'):en('Next prompt →','Weiter →'),'krMain')+'</div>'+answers(q,r.hits[i]):
 '<form id="rrForm"><input maxlength="110" name="answer" aria-label="'+en('Your answer','Deine Antwort')+'" placeholder="'+en('Type one answer…','Eine Antwort eingeben…')+'" spellcheck="false" autocomplete="off"><button type="submit" class="krMain">'+en('Lock in','Bestätigen')+'</button>'+btn('skip',en('Pass','Passen'))+'</form><small role="status" id="krHelp">'+en('Use in-game names. Misses can be retried.','Nutze Namen aus dem Spiel. Bei Fehlern darfst du weiterraten.')+'</small>')+'</div>'
}
function result(){
 return '<div class="krBody"><h2>'+pts(total(run))+' / 800 · '+places[zone(total(run))]+'</h2><div class="krActions">'+btn('copy',en('Copy score','Ergebnis kopieren'),'krMain')+btn('practice',en('New practice','Neue Übungsrunde'))+btn('home',en('Camp','Lager'))+'</div><small role="status" id="krCopy"></small>'+run.ids.map((id,i)=>'<details><summary>'+esc(hit(run,i)?.name||'—')+' · '+pts(score(run,i))+' · '+esc(local(deck[id].prompt))+'</summary>'+answers(deck[id],run.hits[i])+'</details>').join('')+'</div>'
}
function finish(j){
 if(run.review)return
 run.review=true;run.hits.push(j);keep()
 show(j>=0&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
}
function tick(){
 if(!clock())return finish(-1)
 const timer=document.getElementById('krClock')
 timer.textContent=clock()+' s';timer.classList.toggle('krLow',clock()<=5)
}
async function action(a){
 if(a==='daily'||a==='practice'){
  const day=a==='daily'?today():null
  run=(day&&read(day))||{day,at:0,ids:day?ids(day):practice(),hits:[],review:false,until:Date.now()+25000}
  keep()
 }
 if(a==='resume')run=read('practice')
 if(a==='home')run=null
 if(a==='skip')return finish(-1)
 if(a==='next'){run.at++;run.review=false;run.until=Date.now()+25000;keep()}
 if(a==='copy'){
  const msg='Krilliscape · '+(run.day||en('Practice','Training'))+' · '+pts(total(run))+' · '+places[zone(total(run))]+'\n'+run.ids.map((_,i)=>['▫️','⬜','🟩','🟦','🟪','🟨'][score(run,i)/20]).join('')+'\n'+location.href.split('#')[0]+'#krilliscape'
  const out=document.querySelector('#krCopy')
  try{await navigator.clipboard.writeText(msg);out.textContent=en('Score copied','Ergebnis kopiert')}catch{out.textContent=msg}return
 }
 show()
}
function show(moving=false){
 clearTick()
 const page=document.querySelector('#page'),m=run?total(run):0,gain=run?.review?score(run,run.at):0
 page.innerHTML='<div class="kr" data-original>'+stage()+scale()+(!run?intro():run.at===N?result():board(moving))+'</div>'
 const root=page.querySelector('.kr')
 root.onclick=e=>{const b=e.target.closest('[data-rr]');if(b)action(b.dataset.rr)}
 paint(root,moving?m-gain:m,moving?0:gain,moving)
 if(moving){
  const start=performance.now()
  function step(now){
   const elapsed=now-start
   // Each milestone arrives on the same beat, regardless of the eventual answer.
   const progress=Math.min(gain,Math.max(0,elapsed/39))
   paint(root,m-gain+progress,progress,progress<gain)
   if(elapsed>=gain*39+460)return show()
   frame=requestAnimationFrame(step)
  }
  frame=requestAnimationFrame(step)
 }
 const form=root.querySelector('form')
 if(form){
  form.onsubmit=e=>{
   e.preventDefault()
   if(run.day&&!clock())return finish(-1)
   const field=form.elements.answer,j=match(deck[run.ids[run.at]],field.value)
   if(j>=0)return finish(j)
   root.querySelector('#krHelp').textContent=en('Not on this list. Check the spelling or try another name.','Kein Treffer. Prüfe die Schreibweise oder versuche einen anderen Namen.')
   field.focus();field.select()
  }
  form.elements.answer.focus({preventScroll:true})
  if(run.day){interval=setInterval(tick,200);tick()}
 }
 if(root.getBoundingClientRect().top<0)root.scrollIntoView({block:'start'})
}
return {show,unmount,clearTick,deck,ids,practice,match,score,total}
})()
