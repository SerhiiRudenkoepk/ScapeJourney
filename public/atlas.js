const atlasKinds=['lands','npcs','items'],atlasStore={},atlasFilters={},atlasState={market:null}
function atlasRead(file){
 if(!atlasStore[file])atlasStore[file]=fetch(file+'.json').then(r=>{if(!r.ok)throw Error();return r.json()}).catch(e=>{delete atlasStore[file];throw e})
 return atlasStore[file]
}
const atlasWiki=(t,l=t)=>wiki(encodeURIComponent(t.replaceAll(' ','_')),esc(l))
const atlasId=(k,r)=>k==='items'?r[0]:encodeURIComponent(r[0].replaceAll(' ','_')).replaceAll("'",'%27')
const atlasLink=(k,r,label)=>anchor(k+'/'+atlasId(k,r),label||(k==='npcs'?npcPortrait(r[0]):'')+esc(r[0]))
function npcPortrait(name){
 return '<span class=portrait aria-hidden=true><span>'+esc(name.replace(/[^A-Za-z]/g,'').slice(0,1)||'•')+'</span><img alt="" loading=lazy width=52 height=52 src="'+apiUrl('/api/portrait/'+encodeURIComponent(name))+'" onerror="this.remove()"></span>'
}
const atlasImage=id=>'<img class="itemArt" width="36" height="32" alt="" loading="lazy" src="'+apiUrl('/api/atlas/icon/'+id)+'">'
const atlasInfo=(label,content)=>content?'<section class="atlasBlock"><h3>'+label+'</h3>'+content+'</section>':''
const atlasReg=r=>!r||/^(no|general|n\/a)$/i.test(r)?'':r.replaceAll('&',', ')
function isKnown(name){
 const starter=byQuest.get(norm(name))
 if(starter)return journalState(starter)===2
 const p=profile(),key=linked({name},p.quests||{})
 return !!(key&&p.quests[key]===2)||p.loreDone?.[norm(name)]===true
}
function loreCard(row){
 const [name,race,loc,region,cases,bio]=row
 const nearby=atlasState.lands.filter(a=>loc.toLowerCase().includes(a[0].toLowerCase()))
 const facts=[race,loc,atlasReg(region)].filter(Boolean)
 const intro=bio||(!cases.length?'':('Appears in '+cases.length+(cases.length===1?' story':' stories')+'. '+(cases.some(c=>isKnown(c[0]))?'Your completed entries are open below.':'Choose an entry below to see where to start.')))
 return '<h2>'+npcPortrait(name)+esc(name)+'</h2><p class="atlasMeta">'+facts.map(esc).join(' · ')+'</p><p>'+esc(intro)+'</p>'+nearby.map(a=>atlasLink('lands',a)).join(' · ')+
 atlasInfo('Story by quest',cases.length?'<p>Only completed stories are visible. Mark a quest here if your progress hasn’t synced. This changes your local handbook only.</p>'+cases.map(([quest,line],i)=>{
 const known=isKnown(quest),starter=byQuest.get(norm(quest)),p=profile(),synced=p.quests?.[linked({name:quest},p.quests||{})]===2
 const hint=atlasState.starts[quest]||''
 const entry=questData.some(z=>z[0]===quest)?anchor('quests/all/'+norm(quest),esc(quest)):atlasWiki(quest)
 return '<section class="chapter '+(known?'unsealed':'sealed')+'"><div>'+(known?'✓ ':'🔒 ')+entry+'</div>'+(known?'<p>'+esc(line)+'</p><small>'+atlasWiki(name,'Character history · spoilers')+' · '+atlasWiki(line.startsWith('“')?'Transcript:'+quest:quest,'Quest source')+'</small>':'<small>Complete this quest to reveal the entry.</small>'+(hint?'<p>Start · '+esc(hint)+'</p>':''))+(!starter&&synced?'':known&&starter?anchor('quests/'+starter.id,'Edit journal'):'<button data-chapter="'+i+'">'+(known?'Undo completion':'Mark completed')+'</button>')+'</section>'
 }).join(''):'')+'<p>'+atlasWiki(name,'Full Wiki page · may contain spoilers')+'</p>'
}
function localQuest(name){
 const starter=byQuest.get(norm(name))
 if(starter){changeQuest(starter,2);return}
 const a=profile()
 a.loreDone={...a.loreDone,[norm(name)]:!isKnown(name)}
 localStorage[profileKey()]=JSON.stringify(a)
}
function landCard(row){
 const [name,region,intro,travel]=row
 const npc=atlasState.npcs.filter(a=>a[2].toLowerCase().includes(name.toLowerCase())||name===region&&a[3].includes(region))
 const starts=Object.entries(atlasState.starts).filter(([q,t])=>t.toLowerCase().includes(name.toLowerCase()))
 const nearby=atlasState.lands.filter(a=>a[1]===region&&a!==row)
 return '<h2>'+esc(name)+'</h2><p class="atlasMeta">'+esc(region)+'</p>'+mapView(name)+(expeditions[name]?'<h3>Before entering</h3><p>'+spot(expeditions[name])+'</p>':'')+(caverns[name]?anchor('dungeons','← Dungeon directory'):'')+'<p>'+esc(intro)+'</p>'+(travel?'<p>'+esc(travel)+'</p>':'')+atlasWiki(landWiki[name]||name,'Map & travel guide')+
 atlasInfo('Quest starts',starts.map(([q,t])=>'<p>'+anchor('quests/all/'+norm(q),esc(q))+' · '+esc(t)+'</p>').join(''))+
 atlasInfo('Quest NPCs ('+npc.length+')',npc.map(a=>atlasLink('npcs',a)).join(' · '))+
 atlasInfo('More in '+esc(region),nearby.map(a=>atlasLink('lands',a)).join(' · '))
}
async function prices(){
 if(Date.now()-(atlasState.fetched||0)<60000)return atlasState.market
 if(!atlasState.wait)atlasState.wait=(async()=>{
 try{
 const r=await fetch(apiUrl('/api/atlas/prices'),{cache:'no-cache'})
 if(!r.ok)throw Error()
 atlasState.market=await r.json();atlasState.stale=false
 }catch{if(!atlasState.market)atlasState.market=await atlasRead('market');atlasState.stale=true}
 finally{atlasState.wait=null;atlasState.fetched=Date.now()}
 return atlasState.market
 })()
 return atlasState.wait
}
const gold=x=>x==null?'No trade':tally(x)+' gp'
function priceBox(id,el){
 const p=atlasState.market?.[id]
 const trade=(key,label)=>'<div>'+label+'<b>'+gold(p?.[key])+'</b><small>'+(p?.[key+'Time']?new Date(p[key+'Time']*1000).toLocaleString():'')+'</small></div>'
 el.innerHTML='<div class="pricePair">'+trade('high','Instant buy')+trade('low','Instant sell')+'</div><small>'+(atlasState.stale?'Price service unavailable. Showing saved trades. ':'')+'Last reported trades, local time · '+outLink('https://prices.runescape.wiki/osrs/item/'+id,'Price history')+'</small>'
}
function itemRef(t){
 const z=atlasState.byName.get(t.toLowerCase())
 return z?atlasLink('items',z,atlasImage(z[0])+esc(t)):atlasWiki(t)
}
function itemMethods(s){
 const make=(s.r||[]).map(([skill,materials,tools,place,amount,label])=>'<div class="recipe"><strong>'+esc([label,skill,place].filter(Boolean).join(' · ')||'Combine materials')+'</strong>'+(amount&&amount!=='1'?' · Makes '+esc(amount):'')+'<div class="parts">'+materials.map(([n,count])=>'<span>'+esc(count)+' × '+itemRef(n)+'</span>').join('')+'</div>'+(tools?'<div>Tools · '+itemRef(tools)+'</div>':'')+'</div>').join('')
 const grow=(s.f||[]).map(([type,lv,seed,n])=>'<p>'+anchor('skills/Farming','Farming '+lv)+' · Plant '+n+' × '+itemRef(seed)+' in a '+atlasWiki(type)+'.</p>').join('')
 const list=(arr,fn)=>arr?.length?'<ul>'+arr.slice(0,6).map(fn).join('')+'</ul>'+(arr.length>6?'<details><summary>Show '+(arr.length-6)+' more</summary><ul>'+arr.slice(6).map(fn).join('')+'</ul></details>':''):''
 return atlasInfo('Make or gather',make)+atlasInfo('Grow',grow)+atlasInfo('Ground spawns',list(s.g,t=>'<li>'+esc(t)+'</li>'))+atlasInfo('Shops',list(s.s,([name,loc,cost,cur,stock])=>'<li>'+atlasWiki(name)+(loc?' · '+esc(loc):'')+'<br><small>'+esc([cost?cost+' '+cur:'',stock?'Base stock '+stock:''].filter(Boolean).join(' · '))+'</small></li>'))+atlasInfo('Drops & rewards',list(s.d,([src,qty,rate,type])=>'<li>'+atlasWiki(src)+' · '+esc([type,qty?'Qty '+qty:'',rate].filter(Boolean).join(' · '))+'</li>'))
}
function itemCard(row,root){
 const [id,name,page,ge,trade,desc,limit,members]=row
 root.innerHTML='<h2>'+atlasImage(id)+esc(name)+'</h2><p class="atlasMeta">'+(members?'Members':'Free')+' · '+(ge?'Grand Exchange':trade?'Tradeable outside the GE':'Untradeable')+' · ID '+id+(limit?' · Buy limit '+tally(limit):'')+'</p><p>'+esc(desc)+'</p>'+(ge?'<div id="trades">Looking up trades…</div>':'')+'<div id="acquire">Checking sources…</div><div id="sources"></div><p>'+atlasWiki(page||name,'All sources and requirements on the Wiki')+'</p>'
 const trades=root.querySelector('#trades'),methods=root.querySelector('#sources'),explain=root.querySelector('#acquire')
 if(ge)prices().then(()=>priceBox(id,trades)).catch(()=>trades.textContent='Price unavailable.')
 atlasRead('methods/'+id%64).then(shard=>{
 const same=atlasState.items.filter(a=>a[0]!==id&&(a[2]||a[1])===(page||name)&&a[1]!==name)
 const extras=same.length?atlasInfo('Related variants',[...new Map(same.map(a=>[a[1],a])).values()].slice(0,20).map(a=>atlasLink('items',a,esc(a[1]))).join(' · ')):''
 methods.innerHTML=(itemMethods(shard[id]||{})||'<p>No structured method is recorded for this variant. Check the linked Wiki page for quest, event or other requirements.</p>')+extras
 }).catch(()=>methods.textContent='The local sources could not be loaded.')
 fetch(apiUrl('/api/atlas/intro/'+id)).then(r=>r.json()).then(data=>{
 const refs=data.links.filter(t=>{const z=atlasState.byName.get(t.toLowerCase());return z&&z[0]!==id})
 explain.innerHTML=atlasInfo('Item guide',esc(data.intro)+(data.obtain?'<p>'+esc(data.obtain)+'</p>':'')+(refs.length?'<div class="parts">'+refs.map(itemRef).join('')+'</div>':''))
 }).catch(()=>explain.textContent='')
}
async function atlas(k,id){
 const page=$('#page'),items=k==='items',people=k==='npcs',find=$('#find')
 page.innerHTML='<section class="atlas"><div class="worldTabs">'+atlasKinds.map(t=>anchor(t,cats[t][0],k===t?'current':'')).join('')+'</div><div id="atlasBody">Opening '+cats[k][0]+'…</div><footer>Adapted from the '+atlasWiki('Main_Page','OSRS Wiki')+' · '+outLink('https://creativecommons.org/licenses/by-nc-sa/3.0/','CC BY-NC-SA 3.0')+' · Item icons © Jagex via RuneLite · Trades via OSRS Wiki</footer></section>'
 const root=$('#atlasBody')
 find.placeholder='Search '+cats[k][0].toLowerCase()+'…'
 try{
 await Promise.all((items?['goods']:['people','lands','starts']).map(async t=>atlasState[t==='people'?'npcs':t==='goods'?'items':t]=await atlasRead(t)))
 if(!root.isConnected)return
 const rows=atlasState[k]
 if(items&&!atlasState.byName){
 const map=atlasState.byName=new Map()
 for(const a of rows){for(const t of [a[1],a[2]].filter(Boolean)){const key=t.toLowerCase();if(!map.has(key)||a[3]||!a[2]&&map.get(key)[2]&&!map.get(key)[3])map.set(key,a)}}}
 const row=id&&rows.find(r=>String(atlasId(k,r))===id)
 const state=atlasFilters[k]??={term:'',filter:'',p:0}
 find.oninput=()=>{state.term=find.value;state.p=0;if(row)location.hash=k;else{root.querySelector('input').value=find.value;draw()}}
 if(row){
 root.innerHTML=anchor(k,'← All '+cats[k][0])+'<div class="worldDetail"></div>'
 const card=root.querySelector('.worldDetail')
 if(items)itemCard(row,card)
 else if(people){
 card.innerHTML=loreCard(row)
 card.onclick=e=>{const i=e.target.dataset.chapter;if(i!=null){localQuest(row[4][+i][0]);card.innerHTML=loreCard(row)}}
 }else {card.innerHTML=landCard(row);if(innerWidth<=780)card.scrollIntoView()}
 return
 }
 const opts=items?['Grand Exchange','Outside the GE','Free','Members']:people?['With unlocked lore',...new Set(atlasState.lands.map(a=>a[1]))]:[...new Set(rows.map(a=>a[1]))].sort()
 root.innerHTML='<div class="atlasTools"><input aria-label="Search '+cats[k][0]+'" type="search" placeholder="'+(items?'Item name or ID':people?'Name, quest or location':'Town or region')+'"><select aria-label="Filter '+cats[k][0]+'"><option value="">'+(items?'All items':people?'All characters':'All regions')+'</option>'+opts.map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join('')+'</select></div><div id="atlasCount"></div><div id="atlasGrid"></div><div id="atlasNav"></div>'
 const field=root.querySelector('input'),filter=root.querySelector('select'),grid=$('#atlasGrid'),nav=$('#atlasNav')
 field.value=state.term;filter.value=state.filter
 function draw(){
 const t=state.term.trim().toLowerCase(),f=state.filter
 const result=rows.filter(a=>{
 if(f&&!(items?(f==='Grand Exchange'?a[3]:f==='Outside the GE'?!a[3]:f==='Free'?!a[7]:a[7]):people?(f==='With unlocked lore'?a[4].some(c=>isKnown(c[0])):a[3].toLowerCase().includes(f.toLowerCase())):a[1]===f))return false
 return !t||(items?a.slice(0,3):people?[...a.slice(0,4),...a[4].map(c=>c[0])]:a.slice(0,2)).join(' ').toLowerCase().includes(t)
 })
 const score=a=>{let name=a[items?1:0].toLowerCase();return (items&&String(a[0])===t?100:name===t?20:name.startsWith(t)?10:0)+(items?a[3]*2+Number(!a[2]):0)}
 if(t)result.sort((a,b)=>score(b)-score(a))
 const size=36,total=Math.max(1,Math.ceil(result.length/size));state.p=Math.min(state.p,total-1)
 $('#atlasCount').textContent=tally(result.length)+' results · Page '+(state.p+1)+' of '+total
 const visible=result.slice(state.p*size,(state.p+1)*size)
 grid.innerHTML=visible.map(a=>{
 const subtitle=items?(a[3]?'GE':a[4]?'Outside GE':'Untradeable')+' · '+(a[2]||'#'+a[0]):people?[a[2]||atlasReg(a[3]),a[4].length?(a[4].every(c=>isKnown(c[0]))?'✓ ':'🔒 ')+a[4].filter(c=>isKnown(c[0])).length+' / '+a[4].length+' unlocked':''].filter(Boolean).join(' · '):a[1]
 return atlasLink(k,a,(items?atlasImage(a[0]):people?npcPortrait(a[0]):'')+'<span><b>'+esc(a[items?1:0])+'</b><small>'+esc(subtitle)+'</small>'+(items&&a[3]?'<small data-trade="'+a[0]+'"></small>':'')+'</span>')
 }).join('')||'<p>No matches. Try another name or filter.</p>'
 if(items)prices().then(()=>grid.querySelectorAll('[data-trade]').forEach(el=>{
 const p=atlasState.market[el.dataset.trade];el.textContent=(atlasState.stale?'Saved · ':'')+(p?.high?'Buy '+gold(p.high):p?.low?'Sell '+gold(p.low):'No recent trade')
 })).catch(()=>{})
 nav.innerHTML=total>1?'<button data-shift="-1" '+(!state.p?'disabled':'')+'>‹ Previous</button><button data-shift="1" '+(state.p===total-1?'disabled':'')+'>Next ›</button>':''
 }
 field.oninput=()=>{state.term=field.value;find.value='';state.p=0;draw()}
 filter.onchange=()=>{state.filter=filter.value;state.p=0;draw()}
 nav.onclick=e=>{if(e.target.dataset.shift){state.p+=+e.target.dataset.shift;draw();root.scrollIntoView()}}
 draw()
 }catch(err){root.textContent='This directory could not load. Refresh to try again.';console.error(err)}
}
function atlasIcons(){
 document.addEventListener('error',e=>{
 const img=e.target
 if(!img.matches?.('.itemArt'))return
 if(!img.dataset.retry){img.dataset.retry=1;img.src='https://static.runelite.net/cache/item/icon/'+img.src.split('/').pop()+'.png'}
 else{img.alt='—';img.title='Icon unavailable'}
 },true)
}
