const gear=['Adventurer','Bronze','Steel','Mithril','Adamant','Rune','Dragon','Barrows'], thresholds=[0,2,5,20,30,40,60,70]
const norm=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'')
const profileKey=()=> 'profile:'+user.toLowerCase(), profile=()=>JSON.parse(localStorage[profileKey()]||'{}')
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
let busy=false,note=''
function markManual(k){let a=profile();a.edited={...a.edited,[k]:true};localStorage[profileKey()]=JSON.stringify(a)}
function decoded(data){
 const levels={},quests={}
 for(const [name,value] of Object.entries(data.levels||{})){
 const n=norm(value?.name||name).replace("runecrafting","runecraft"),level=Number(value?.level??value)
 if(Number.isInteger(level)&&level>=1&&level<=99)levels[n]={level}
 }
 for(const s of data.skills||[])if(s.level>0&&s.name)levels[norm(s.name).replace("runecrafting","runecraft")]={level:+s.level,xp:s.xp>=0?+s.xp:null}
 for(const [key,val] of Object.entries(data.quests||{})){
 const name=val?.name||val?.title||key,code=norm(val?.state??val?.status??val)
 const state=['finished','completed','complete','2'].includes(code)?2:['inprogress','started','1'].includes(code)?1:['notstarted','0'].includes(code)?0:null
 if(state!==null&&/[a-z]/i.test(name)&&name.length<120)quests[name]=state
 }
 return {levels,quests}
}
function linked(x,all){return Object.keys(all).find(n=>norm(n).replace('and','')===norm(x.name).replace('and','')||(x.id==='dragon'&&norm(n)==='dragonslayer'))}
function importData(data){
 const a=profile(),{levels,quests}=decoded(data),now=Date.now(),msg=[]
 if(levels.defence||levels.overall||levels.attack){
 a.levels=levels;a.statsTime=now;a.source=data.skills?.length?'HiScores':'WikiSync';msg.push(a.source+' updated.')
 }else msg.push('Skills unavailable. Check your name or try later.')
 if(fullRoute.some(x=>linked(x,quests))){
 a.quests=quests;a.questTime=now
 for(const x of fullRoute){let key=linked(x,quests);if(!key)continue
 if(!a.edited?.[x.id]||progress[x.id]===quests[key]||quests[key]===2){progress[x.id]=quests[key];if(a.edited)delete a.edited[x.id]}}
 save();load();msg.push('WikiSync quests imported.')
 }else msg.push(data.wikiError===404?'No WikiSync record. Enable WikiSync in RuneLite and log in.':'No readable WikiSync update. Saved quest progress kept.')
 localStorage[profileKey()]=JSON.stringify(a);note=msg.join(' ')
}
async function refreshPlayer(){ if(!user)return character()
 if(busy)return
 if(onGitHubPages&&!SCAPEJOURNEY_API.trim()){note="Live sync needs a connected backend. Saved data kept.";drawTrail();return}
 busy=true;$("#trail").hidden=false;note='Looking up '+user+'…';drawTrail()
 try{const r=await fetch(apiUrl('/api/player?name='+encodeURIComponent(user)),{signal:AbortSignal.timeout(14000)})
 if(!r.ok)throw Error();importData(await r.json())
 }catch{note='Lookup unavailable. Saved data kept. Try again later.'}
 finally{busy=false;render()}
}
function total(a){const l=a.levels||{};return l.overall?.level||(skills.every(([n])=>l[norm(n)])?skills.reduce((v,[n])=>v+l[norm(n)].level,0):'—')}
const sprite=i=>'<span class=walker style="background-position:'+i%4*100/3+'% '+(i<4?0:100)+'%"></span>'
function drawTrail(){
 const a=profile(),def=Math.min(a.free?40:99,a.levels?.defence?.level||0),rank=thresholds.findLastIndex(t=>t<=(def||0))
 const {count,next:target,state}=snapshot(a),max=fullRoute.length,label='quests'
 const {place,scene}=regionalView(target),sword=bestSword(a)
 const sheet=scene>4||!scene?2:1
 const bg='style="--sheet:url(regions'+sheet+'.webp);--winter:url(winter'+sheet+'.webp);--frame:'+(0.3+(scene?(scene-1)%4:0)*33.13)+'%"'
 const caption=target?(state.get(target)===1?'In progress':'Up next')+' · '+target.name:'Journal complete'
 const chapterIndex=target?Math.floor(target.i/16):0
 const resume=(!location.hash||location.hash==='#home')?anchor(target?'quests/ch'+chapterIndex:'quests','<span><small>'+(target?'Chapter '+(chapterIndex+1)+' · '+arcs[chapterIndex][0]:'All quests complete')+'</small>'+(target?'Continue':'Review')+' your journey</span><b aria-hidden=true>→</b>','resumeJourney'):''
 $('#trail').innerHTML='<div class=trailhead><b>'+esc(user||'Guest')+'</b><span>Total '+total(a)+'</span><span>'+count+' / '+max+' '+label+'</span><button id=look '+(busy?'disabled':'')+'>'+(busy?'Checking…':a.statsTime||a.questTime?'Refresh':'Sync player')+'</button><button id=details>Character</button></div><div class=land>'+skillGrid(a)+'<div class=stage><div class="road '+(scene?'regional':'')+'" '+bg+' role=img aria-label="'+esc(place)+', '+gear[rank]+', '+(sword?.[1]||'starter sword')+', '+count+' of '+max+' complete"><div class=lane><div class=marker style="left:'+100*count/max+'%">'+sprite(rank)+heldBlade(sword)+'</div></div></div><div class=where><b>'+esc(place)+'</b> · '+esc(caption)+'</div>'+resume+'<div class=kit><span>'+glyph('Defence')+gear[rank]+'</span><span>'+glyph('Attack')+(sword?.[1]||'Starter sword')+'</span><button type=button id=mode title="Switch between free and members’ equipment">'+(a.free?'Free gear':'All gear')+'</button></div></div></div>'+(note?'<div role=status class=message>'+esc(note)+'</div>':'')
 if(resume) $('.resumeJourney').onclick=()=>{journalAccess=journalDiff=journalFilter=''}
 $('#mode').onclick=()=>{const p=profile();p.free=!p.free;localStorage[profileKey()]=JSON.stringify(p);drawTrail()}
 $('#look').onclick=refreshPlayer;$('#details').onclick=character;$('#user').onclick=character
}
function character(){
 const a=profile(), pretty=t=>t?new Date(t).toLocaleString():'No sync yet'
 modal('<form id=playerForm><h2>Character</h2><label>RuneScape name<input name=rsn required maxlength=12 pattern="[A-Za-z0-9 _\\-]{1,12}" autocomplete=off></label><button class=primary '+(busy?'disabled':'')+'>Sync player</button> <button type=button id=offline '+(busy?'disabled':'')+'>Open local journal</button><p>Sync checks public HiScores and '+wiki('RuneScape:WikiSync','WikiSync')+' by name. Enable WikiSync in RuneLite for quests. Manual edits stay until matched or completed in game.</p><h3>Skills · Total '+total(a)+'</h3><small>'+(a.source||'Skills')+' · '+pretty(a.statsTime)+'</small><div class=levels>'+skills.map(([n])=>anchor('skills/'+n,n+' <b>'+(a.levels?.[norm(n)]?.level||'—')+'</b>')).join('')+'</div><h3>WikiSync quests</h3><small>'+pretty(a.questTime)+'</small>'+(a.quests?'<details><summary>View synced entries</summary>'+Object.entries(a.quests).sort((a,b)=>b[1]-a[1]).map(([n,s])=>'<div class=s'+s+'>'+symbols[s]+' '+esc(n)+'</div>').join('')+'</details>':'<p>Track all 192 quests manually or sync your character.</p>')+'<h3>Armour milestones</h3><p>Illustrations follow Defence, not equipped items. Without a level, your character wears the starter outfit.</p><div class=outfits>'+gear.map((t,i)=>'<div>'+sprite(i)+t+'<br>Lv '+(thresholds[i]||1)+'</div>').join('')+'</div></form>')
 $('#playerForm').insertAdjacentHTML('beforeend','<h3>Sword milestones</h3><p>Attack selects the highest qualifying sword below. Free gear stops at rune. These are illustrated milestones, independent of items owned. Raid weapons are excluded.</p>'+swordTiers.map(t=>'<div class=tier><b>'+t[0]+'</b>'+t[1]+(t[4]?' · '+t[5]+' '+t[4]:'')+'</div>').join(''))
 const f=$('#playerForm');f.rsn.value=user
 function switchTo(sync){if(busy||!f.reportValidity()||!f.rsn.value.trim())return
 user=localStorage.person=f.rsn.value.trim();note='';load();pop.close();render();if(sync)refreshPlayer()}
 f.onsubmit=e=>{e.preventDefault();switchTo(true)};$('#offline').onclick=()=>switchTo(false)
}
