const $=s=>document.querySelector(s), main=$('#main')
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem('scape.rs3.'+k))??f}catch{return f}}
const store=(k,v)=>localStorage.setItem('scape.rs3.'+k,JSON.stringify(v))
let de=localStorage.getItem('scape.language')==='de',name=read('name',''),serial=0
localStorage.setItem('scape.game','rs3')
const l=(a,b)=>de?b:a,e=s=>String(s??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';'),norm=s=>String(s).toLowerCase().replace(/[^a-z0-9äöüß]/g,'')
const fmt=n=>Number(n).toLocaleString(de?'de-DE':'en-GB')
const profile=()=>read('profile.'+name.toLowerCase(),{levels:{},xp:{},quests:{},marks:{},meta:{}})
let p=profile()
const save=()=>store('profile.'+name.toLowerCase(),p)
const cache={},fetchData=async url=>{const r=await fetch(url);if(!r.ok)throw Error(r.status);return r.json()}
function data(k){return cache[k]??=fetchData('rs3/'+k+'.json').catch(err=>{delete cache[k];throw err})}
const api=path=>fetchData((typeof apiUrl==='function'?apiUrl('/api/rs3/'+path):'/api/rs3/'+path))
const wiki=(slug,text)=>'<a target="_blank" rel="noopener" href="'+e(/^https:\/\//.test(slug)?slug:'https://runescape.wiki/w/'+slug.replaceAll(' ','_'))+'">'+e(text||l('Full guide','Zum Wiki'))+' ↗</a>'
const A=(route,t,c='')=>'<a href="#'+e(route)+'" class="'+c+'">'+t+'</a>'
const btn=(a,t,c='')=>'<button data-act="'+e(a)+'" class="'+c+'">'+t+'</button>'
const panel=s=>'<div class="panel">'+s+'</div>',fold=(t,b,open=false)=>'<details class="entry" '+(open?'open':'')+'><summary>'+t+'</summary><div class="inside">'+b+'</div></details>'
const opt=(s,i)=>'<option value="'+e(i)+'">'+e(s)+'</option>'
const ico=s=>'<img class="ico" src="rs3/icons/'+e(s)+'.png" alt="">'
const labels={Powers:'Aktionsleiste',Home:'Start',Journey:'Questreise',Skills:'Fertigkeiten',Character:'Charakter',Play:'Spielen',Guides:'Ratgeber',World:'Welt',News:'Neuigkeiten',Polls:'Umfragen',Bosses:'Bosse',Achievements:'Erfolge',Lands:'Orte',Pets:'Haustiere',Dungeons:'Verliese',Items:'Gegenstände',Novice:'Einstieg',Travel:'Reisen',Money:'Geld verdienen',Activities:'Aktivitäten',Combat:'Kampf',Search:'Suche',Sources:'Quellen',Planner:'Planer'}
const label=k=>de?labels[k]||k:({Powers:'Abilities & spells',Novice:'Beginner guide',Money:'Money making',Journey:'Quest journey',Items:'Items & prices',Combat:'Combat & gear'})[k]||k
const groups={Play:['Journey','Skills','Character','Achievements','Planner','Krilliscape'],Guides:['Novice','Combat','Powers','Bosses','Dungeons','Raids','Travel','Money','Activities'],World:['Lands','NPCs','Pets','Items']}
const books=['Pets','Achievements','Bosses','Dungeons','Lands','Items','NPCs','News','Polls']
const names=['Pathfinder','Adventurer','Champion','Heroic','Legendary','Mythic','World Guardian','Age of Chaos','Seasonal']
let skills,quests,guides,basic,chapters,route,sub,itemNames=[]
const done=q=>p.quests[norm(q)]==='COMPLETED'
const level=s=>p.levels[s]??(s==='Constitution'?10:1)
const qlink=q=>{const i=quests.findIndex(x=>norm(x[0])===norm(q));return i>=0?A('Journey/'+i,e(q)):wiki(q,q)}
const skillName=s=>skills.find(a=>a[0]===s)?.[+de]||s
function header(){
 document.documentElement.lang=de?'de':'en'
 document.title=label(route)+' · RuneScape 3 · ScapeJourney'
 $('#player').textContent=(name||label('Character'))+' ▾'
 $('#lang').innerHTML=['en','de'].map(t=>'<button data-code="'+t+'" aria-pressed="'+(document.documentElement.lang===t)+'">'+t.toUpperCase()+'</button>').join('')
 $('#query').placeholder=l('Search RuneScape 3…','RuneScape 3 durchsuchen…')
 $('#nav').innerHTML=A('Home',label('Home'),route==='Home'?'active':'')+Object.entries(groups).map(([k,v])=>'<details><summary class="'+(v.includes(route)?'active':'')+'">'+label(k)+'</summary><div>'+v.map(r=>A(r,label(r))).join('')+'</div></details>').join('')+['News','Polls'].map(k=>A(k,label(k),route===k?'active':'')).join('')
 $('#snow').title=l('Snow','Schnee')
 $('#credits').textContent=l('Independent fan guide. Progress is saved on this browser.','Unabhängiger Fan-Ratgeber. Fortschritt wird in diesem Browser gespeichert.')
}
const sections=[
 ['Journey','Follow a quest route through the ages of Gielinor.','Folge der Geschichte durch die Zeitalter Gielinors.'],
 ['Skills','Train all 29 skills and plan your next level.','Trainiere alle 29 Fertigkeiten.'],
 ['Novice','From Tutorial Island to your first goals.','Deine ersten Schritte nach der Einführung.'],
 ['Combat','Learn combat styles, abilities and equipment.','Kampfstile, Fähigkeiten und Ausrüstung.'],
 ['Dungeons','Find entrances and underground routes.','Finde Eingänge und unterirdische Wege.'],
 ['Raids','Take on the Liberation of Mazcab.','Befreie Mazcab mit deiner Gruppe.'],
 ['Travel','Explore lodestones and teleport routes.','Finde Magnetiten und Teleportziele.'],
 ['Money','Earn coins and compare methods.','Verdiene Gold und vergleiche Methoden.'],
 ['News','Read the latest game updates from Jagex.','Aktuelle Spielneuigkeiten von Jagex.'],
 ['Polls','Explore past votes and community decisions.','Frühere Abstimmungen und Ergebnisse.'],
 ['Lands','Explore regions, towns and local quests.','Entdecke Orte und ihre Quests.'],
 ['NPCs','Meet characters and reveal their stories.','Lerne Charaktere und ihre Geschichte kennen.'],
 ['Pets','Find companions and learn how to get them.','Finde Begleiter und schalte sie frei.'],
 ['Achievements','Track challenges and area tasks.','Verfolge Erfolge und Gebietsaufgaben.'],
 ['Items','Look up items and Grand Exchange prices.','Suche Objekte und Preise der Markthalle.'],
 ['Bosses','Check encounter types and requirements.','Prüfe Kämpfe und Voraussetzungen.'],
 ['Activities','Discover ports, farms and diversions.','Entdecke Häfen, Farmen und Aktivitäten.'],
 ['Powers','Inspect spells, prayers and combat actions.','Zauber, Gebete und Kampffähigkeiten.'],
 ['Planner','Keep track of recurring activities.','Behalte wiederkehrende Aufgaben im Blick.'],
 ['Krilliscape','Test your knowledge of RuneScape 3.','Teste dein Wissen über RuneScape 3.']
]
let media,people,actions,shots
function box(title,content){return '<section class="frame"><h2>'+title+'</h2><div class="padding">'+content+'</div></section>'}
function tile(k){return '<img class="thumb" src="rs3/tiles/'+k+'.webp" alt="">'}
function progressInfo(){
 const list=chapters.slice(0,8).flat(),n=list.filter(q=>done(q[0])).length
 const next=list.find(q=>state(q)===1)||list.find(q=>!done(q[0])&&q[8].every(done)&&p.meta[norm(q[0])]?.eligible!==false&&Object.entries(q[15]).every(([k,v])=>k==='quest points'||level(k)>=v))||list.find(q=>!done(q[0]))
 return {list,n,next,url:next?'Journey/'+quests.indexOf(next):'Journey'}
}
function landscape(){
 const {list,n,next,url}=progressInfo(),skill=route==='Skills'&&basic.caps[sub]?sub:''
 const sec=sections.find(x=>x[0]===route)
 const head=route==='Home'?l('Your guide to Gielinor','Dein Weg durch Gielinor'):skill?skillName(skill)+' '+l('training','· Training'):label(route)
 const desc=skill?skills.find(x=>x[0]===skill)[2+Number(de)].split('. ')[0]+'.':sec?sec[1+Number(de)]:l('RuneScape 3 · Player handbook','RuneScape 3 · Spielerhandbuch')
 $('#mast').innerHTML='<div class="wrap">'+(skill?ico(skill):tile(sec?route:'Journey'))+'<div><h1>'+e(head)+'</h1><p>'+e(desc)+'</p></div></div>'
 const total=skills.reduce((v,[s])=>v+level(s),0)
 const cells=Object.keys(basic.caps).map(s=>A('Skills/'+s,ico(s)+'<span>'+e(skillName(s))+'</span><b>'+level(s)+'</b>','cell'+(s===skill?' chosen':''))).join('')
 $('#trail').innerHTML=['Krilliscape','Search','Character','Sources'].includes(route)?'':'<section class="sheet"><div class="sheethead"><b>'+e(name||l('Adventurer','Abenteurer'))+'</b><span>'+l('Total','Gesamt')+' '+fmt(total)+'</span><span>'+n+' / '+list.length+' Quests</span>'+ (name?'<button id="refreshProfile">'+l('Refresh','Aktualisieren')+'</button>':A('Character',l('Sync player','Synchronisieren'),'highlight'))+A('Character',label('Character'),'quiet')+'</div><div class="trailbody"><div class="matrix">'+cells+A('Skills',l('All skills →','Alle →'),'cell all')+'</div><div class="scene">'+road(next,url,n,list)+'</div></div></section>'
 if($('#trail [data-act="kit"]'))$('#trail [data-act="kit"]').onclick=()=>{p.free=!p.free;save();landscape()}
 if($('#refreshProfile'))$('#refreshProfile').onclick=()=>{window.addEventListener('hashchange',()=>$('#sync')?.requestSubmit(),{once:true});location.hash='Character'}
}
function calculator(){
 return box(l('XP calculator','EP-Rechner'),'<select id="xpSkill">'+skills.map(([k])=>opt(skillName(k),k)).join('')+'</select><div class="calc"><label>'+l('Current level','Stufe')+'<input id="xpFrom" min="1" type="number"></label><label>'+l('Target level','Zielstufe')+'<input id="xpTo" type="number" min="1"></label></div><b id="xpResult"></b>')
}
function calcInit(){
 const pick=$('#xpSkill'),a=$('#xpFrom'),b=$('#xpTo')
 if(!pick)return
 const recalc=()=>{$('#xpResult').textContent=a.value&&b.value&&a.validity.valid&&b.validity.valid&&+b.value>+a.value?fmt(xp(pick.value,+b.value)-xp(pick.value,+a.value))+l(' XP to go',' EP fehlen'):l('Choose a higher target up to ','Wähle ein höheres Ziel bis ')+basic.caps[pick.value]}
 pick.onchange=()=>{a.max=b.max=basic.caps[pick.value];a.value=level(pick.value);b.value=Math.min(+a.value+5,+a.max);recalc()}
 a.oninput=b.oninput=recalc;if(route==='Skills')pick.value=sub;pick.onchange()
}
function home(){
 const {list,n,next,url}=progressInfo()
 const panelEvent=christmas()
 const cards=sections.map(([key,en,ger])=>A(key,tile(key)+'<span><strong>'+label(key)+'</strong>'+l(en,ger)+'</span>','sectionlink')).join('')
 const journey=box(l('Your journey','Deine Reise'),'<b>'+n+' / '+list.length+' Quests</b><progress value="'+n+'" max="'+list.length+'"></progress><small>'+l('UP NEXT','ALS NÄCHSTES')+'</small><h3>'+A(url,e(next?.[0]||label('Journey')))+'</h3><p>'+e(next?.[3+Number(de)]||'')+'</p>'+A('Journey',l('Open quest journal →','Questbuch öffnen →')))
 return panelEvent+'<div class="columns"><div><h2>'+l('Browse the handbook','Handbuch durchsuchen')+'</h2><div class="directory">'+cards+'</div><h2>'+l('Popular starting points','Beliebte Einstiege')+'</h2><div class="directory">'+['Magic','Prayer','Archaeology','Necromancy','Invention','Dungeoneering'].map(s=>A('Skills/'+s,ico(s)+' '+skillName(s),'topic')).join('')+'</div></div><aside>'+journey+calculator()+box(l('Wiki tools','Wiki-Werkzeuge'),['World_map','Quests/Strategy','Money_making_guide'].map(t=>wiki(t,t.replaceAll('_',' '))).join(' · '))+'</aside></div>'
}
function photo(k,i){
 return media[k+i]?'<img class="photo" loading="lazy" src="rs3/photos/'+k+i+'.webp" alt="">':''
}
const face=r=>'<img class="portrait" loading="lazy" src="rs3/faces/'+r[3]+'.webp" alt="">'
const npcCard=r=>A('NPCs/'+r[3],face(r)+'<span><strong>'+e(r[0])+'</strong><small>'+e(r[7]||r[5][0])+'</small>'+loreCount(r)+'</span>','sectionlink bio')
function cast(title){
 const list=people.filter(r=>r[5].includes(title))
 return list.length?fold(label('NPCs')+' · '+list.length,'<div class="grid">'+list.map(npcCard).join('')+'</div>'):''
}
function loreCount(r){
 const names=Object.keys(r[6]),total=names.length,n=names.filter(done).length
 return total?'<small class="tally'+(n===total?' whole':'')+'">'+l('Lore','Geschichte')+' <b>'+n+'/'+total+'</b><progress aria-hidden="true" value="'+n+'" max="'+total+'"></progress></small>':'<small class="tally">'+l('Profile only','Nur Profil')+'</small>'
}
function speech(r){
 if(!r[8])return ''
 const [who,line,source]=r[8]
 return '<blockquote class="speech"><div><q>'+e(line)+'</q><small>— '+e(who)+' · '+wiki(source,l('Transcript (spoilers)','Dialog (Spoiler)'))+'</small></div></blockquote>'
}
function biography(r){
 const [n,slug,intro,,place,qs,stories,race]=r
 const parts=qs.filter(q=>stories[q]?.length).map(q=>done(q)?fold('✓ '+e(q),stories[q].map(t=>'<p>'+linked(t)+'</p>').join('')+qlink(q),true):'<div class="gate">'+l('Complete ','Schließe ')+qlink(q)+l(' to unlock this chapter.',' ab, um dieses Kapitel zu lesen.')+'</div>').join('')
 const locations=place&& !/^(?:No|Unknown|Varies|N\/A)$/.test(place)?place.split(', ').slice(0,6).map(t=>placesByName.has(norm(t))?A('Lands/'+placesByName.get(norm(t)),e(t)):A('Search/'+encodeURIComponent(t),e(t))).join(' · '):''
 return (de?'<p>Archivtexte auf Englisch</p>':'')+'<div class="columns folios profile"><div>'+box(face(r)+e(n),'<p class="opening">'+linked(intro[0])+'</p>'+speech(r))+(parts?'<h2>'+l('Story by quest','Geschichte nach Quest')+'</h2>'+parts:'')+'</div><aside>'+box(l('Profile','Steckbrief'),e(race)+'<p>'+locations+'</p>'+loreCount(r))+(qs.length?box(l('Related quests','Zugehörige Quests'),qs.map(q=>'<div class="line">'+(done(q)?'✓ ':'')+qlink(q)+'</div>').join('')):'')+'<small>'+wiki(slug,'RuneScape Wiki contributors')+' · CC BY-NC-SA 3.0 · © Jagex</small></aside></div>'
}
function christmas(now=Date.now()){
 if(now<Date.parse('2026-12-08T00:00Z')||now>=Date.parse('2027-01-04T00:00Z'))return ''
 const idx=quests.findIndex(q=>q[0]==='Holiday Chicanery'),imp=people.find(r=>r[0]==='Angelo')
 if(idx<0||!imp)return ''
 return '<section class="yuletide">'+A('NPCs/'+imp[3],face(imp).replace('alt=""','alt="Angelo"'), 'imp')+'<div><div class="season"><b>'+l('Current event quest','Aktuelle Festquest')+'</b><time datetime="2027-01-03T23:59Z">'+l('Ends 3 Jan 2027','Bis 3. Jan. 2027')+' · 23:59 UTC</time></div><h2>'+A('Journey/'+idx,'Holiday Chicanery →')+'</h2><q>'+e(imp[8][1])+'</q> — '+A('NPCs/'+imp[3],'Angelo')+'<p>'+l('Meet Angelo by the decorated tree outside Santa’s grotto at the north end of ','Triff Angelo am geschmückten Baum vor Santas Grotte im Norden von ')+A('Lands/74',l('Christmas Village','Weihnachtsdorf'))+'.</p><div class="treats"><b>'+l('Rewards','Belohnungen')+'</b>'+wiki('Christmas_spirit','2,000 Christmas spirit')+wiki('Giant_christmas_present','Giant Christmas present & plans')+wiki('2026_Christmas_event#Angelo%27s_Present_Delivery','Present delivery (members)')+'</div></div></section>'
}
function shot(k){
 const [file,text,src]=shots[k]
 return '<figure><img loading="lazy" alt="'+e(text)+'" src="rs3/shots/'+e(file)+'"><figcaption>'+wiki(src,text)+'</figcaption></figure>'
}
function grimoire(k){
 const tabs=({Prayer:['Prayers','Ancient Curses'],Magic:['Standard spells','Ancient spells','Lunar spells','Daemonheim spells','All spells','Magic'],Necromancy:['Necromancy','Incantations'],Strength:['Melee'],Attack:['Melee'],Agility:['Melee','Magic','Ranged']})[k]||[k]
 return box(ico(k)+l('Ability book','Fähigkeiten'),'<div id="codex"><select aria-label="Book" id="book">'+tabs.map(t=>opt(t==='All spells'?'Shared spells':t,t)).join('')+'</select><p id="milestone"></p><div class="spread"><div id="runes"></div><div id="detail"></div></div></div>')
}
function requirement(r){
 const sk=r[5].split(' ')[1]||(/Prayers|Curses/.test(r[4])?'Prayer':r[4]==='Incantations'?'Necromancy':'Magic')
 return [sk,parseInt(r[5])||0]
}
function ability(r){
 const [n,slug,desc,src,tab,,type,base]=r,[sk,lv]=requirement(r)
 const [prose,...stats]=desc.split(' · ')
 const left=Math.max(0,xp(sk,lv)-(p.xp[sk]||xp(sk,level(sk))))
 const cast=/spells|Incantations/.test(tab)
 const cost=(stats[0]||'').replace(/(\d+) ([A-Za-z]+ rune)/g,(_,v,t)=>{
 const id=itemsByName.get(norm(t))
 return id==null?wiki(t,v+' '+t):A('Items/'+id,itemIcon(id)+v+' '+e(t))
 })
 const how={'Ancient spells':'Complete Desert Treasure and use the altar in the pyramid to change spellbooks.','Lunar spells':'Complete Lunar Diplomacy and visit the Astral Altar on Lunar Isle.','Ancient Curses':'After The Temple at Senntisten, pray at the altar in the temple to switch to curses.',Incantations:'Open the Necromancy spellbook. Check the talent tree at the Well of Souls in the City of Um for unlocks.','Daemonheim spells':'Available inside the dungeons of Daemonheim.',Prayers:'Activate a prayer to use it. Pray at an altar to replenish your points.'}[tab]
 return '<div class="powerTitle"><img src="'+e(src)+'" alt=""><div><small>'+e(sk)+' '+lv+' · '+e(type)+'</small><h3>'+e(n)+'</h3></div></div><p class="gain">'+(left?fmt(left)+l(' XP remaining',' EP fehlen'):l('Level reached','Stufe erreicht'))+'</p><div class="cost">'+(cast?'<b>'+l('Runes per cast','Runen pro Zauber')+(base?' · '+e(base)+' XP':'')+'</b><div>'+(cost||l('No runes','Keine Runen'))+'</div>':sk==='Prayer'?l('Prayer drain','Gebetsverbrauch')+' · '+e(stats[0]):'<b>'+e(stats.slice(0,2).join(' · '))+'</b><br>'+linked(stats.slice(2).join(' · ')))+'</div><p>'+linked(prose.replace(/\[sic\]/g,'').replace(/\[number\]s duration\./g,'Duration varies.').replace(/\[number\]\s*/g,'').replace(/\.- /g,'. ').replace(/\.([A-Z])/g,'. $1').replace(/([a-z)])\+/g,'$1 · +'))+'</p>'+(how?'<p>'+linked(how)+'</p>':'')+wiki(slug,l('Wiki guide','Wiki'))
}
function bookInit(){
 const book=$('#book');if(!book)return
 book.onchange=()=>{
 const items=actions.filter((r,i)=>r[4]===book.value&&actions.findIndex(x=>x[4]===r[4]&&x[1]===r[1]&&x[2]===r[2])===i&&(sub!=='Agility'||requirement(r)[0]==='Agility')).sort((a,b)=>parseInt(a[5])-parseInt(b[5]))
 const next=items.find(r=>{const [k,v]=requirement(r);return level(k)<v})
 $('#milestone').innerHTML=items.length+' · '+e(book.value)+(next?' · '+l('Next at ','Weiter bei ')+e(next[5])+' — <button id="nextPower">'+e(next[0])+'</button>':'')
 $('#runes').innerHTML=items.map(([n,,,src,,lv])=>'<button title="'+e(n)+'" aria-label="'+e(n)+'"><img src="'+e(src)+'" alt=""><small>'+parseInt(lv)+'</small></button>').join('')
 const buttons=Array.from($('#runes').children)
 buttons.forEach((b,i)=>{
 b.onmouseenter=b.onfocus=b.onclick=()=>{
 buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
 $('#detail').innerHTML=ability(items[i])+ '<p>'+A('Powers/'+encodeURIComponent(book.value),l('Build an action bar →','Aktionsleiste →'))+'</p>'
 }
 })
 if(next)$('#nextPower').onclick=()=>buttons[items.indexOf(next)].focus()
 buttons[0]?.onclick()
 }
 book.onchange()
}
function skillsPage(){
 const s=skills.find(x=>x[0]===sub)
 if(!s){
 const sets=[[l('Combat','Kampf'),'Attack Strength Defence Constitution Magic Ranged Prayer Summoning Necromancy'],[l('Gathering','Sammeln'),'Mining Fishing Woodcutting Farming Hunter Divination Archaeology'],[l('Production','Herstellung'),'Cooking Smithing Crafting Firemaking Runecrafting Fletching Construction Herblore Invention'],[l('Support','Unterstützung'),'Agility Thieving Slayer Dungeoneering']]
 return '<div class="skillsets">'+sets.map(([t,keys])=>box(t,keys.split(' ').map(k=>A('Skills/'+k,ico(k)+e(skillName(k))+'<small>'+(training[k].free>=basic.caps[k]?l('Free','Frei'):training[k].free?'1–'+training[k].free:l('Members','Mitglieder'))+'</small>','cell')).join(''))).join('')+'</div>'
 }
 const k=s[0],book=({Ranged:'Ranged',Constitution:'Constitution',Necromancy:'Necromancy',Attack:'Melee',Strength:'Melee',Defence:'Defence'})[k],needed=quests.filter(q=>q[15][k]&&!done(q[0])).sort((a,b)=>a[15][k]-b[15][k])
 return trainingPage(s,k,book,needed)
}
function itemLine(line,ids){
 let result='',at=0
 const hits=ids.map(i=>[i,line.toLowerCase().indexOf(itemNames[i].toLowerCase())]).sort((a,b)=>a[1]-b[1])
 for(const [id,index] of hits)if(index>=at){
  const end=index+itemNames[id].length
  result+=e(line.slice(at,index))+A('Items/'+id,e(line.slice(index,end)));at=end
 }
 return result+e(line.slice(at))
}
let dungeonRows,lands,regions,training,field,walks,bestiary,vault,itemData
const indexBy=(rows,k=0)=>new Map(rows.map((r,i)=>[norm(r[k]),i]))
let placesByName,itemsByName
const tierData=[[1,'Leather','#8b5a3d'],[5,'Bronze','#c97c45'],[10,'Iron','#838897'],[20,'Steel','#b2c7d8'],[30,'Mithril','#526ac9'],[40,'Adamant','#60a687'],[50,'Rune','#2da6c0'],[60,'Orikalkum','#bd413d'],[70,'Necronium','#9254c0'],[80,'Bane','#465878'],[90,'Elder rune','#5779ab'],[100,'Primal','#c94829']]
function equipment(skill){return tierData.filter(([v])=>v<=Math.min(p.free?50:120,level(skill))).at(-1)}
function locationFor(q){
 let detail=[q?.[13],q?.[17],q?.[3],q?.[10]].join(' ').toLowerCase()
 let i=regions.find(i=>detail.includes(lands[i][0].toLowerCase().split(' (')[0]))
 if(i==null)i=regions.find(i=>detail.includes(lands[i][0].split(' ')[0].toLowerCase())&&lands[i][0].split(' ')[0].length>5)
 if(i==null){
 const nearby=[[/desert|kharid|menaphos/,0],[/morytania|myreque|vampyre/,19],[/elf|elven|tirannwn/,104],[/wilderness/,39],[/gnome/,131],[/karamja/,18],[/fremennik/,80],[/white knight|asgarni/,43],[/troll/,17],[/misthalin/,79],[/mahjarrat|elder god/,116]]
 i=nearby.find(([pat])=>pat.test(detail))?.[1]
 }
 return i??[79,17,144,43,5,104,116,46,79][chapters.findIndex(c=>c.includes(q))]??79
}
function country(q,i){
 const match=t=>[
 [/christmas|chicanery|snow|violet|yeti/i,7],[/necroman|city of um|soul searching|death's office/i,11],
 [/kharid|desert|menaphos|elid|narda|sophanem|pollnivneach|uzer/i,4],
 [/morytan|canifis|myreque|vampyr|mort |barrows|burgh|darkmeyer|meiyer|phasm|haunt/i,5],
 [/isafdar|elf|elv|tirannwn|lletya|prifddinas|gnome|arposandra|lost city|zanaris/i,6],
 [/draynor|wizard.?s.? tower|rimmington/i,3],[/karamja|anachronia|tai bwo|brimhaven|shilo|mos le|jungle|ape atoll/i,10],
 [/sarim|port |pirate|sail|ship|sea |island|entrana|catherby|witchaven|reldo's boat|rellekka|fremennik/i,8],
 [/falador|white knight|camelot|seers|asgarni|taverley/i,9],[/burthorpe|ice mountain|troll|goblin village|keldagrim|dwar|death plateau|daemonheim|wilderness|fort forinthry/i,1],
 [/varrock|ardougne|yanille|guild|misthalin|market/i,2],[/lumbridge|mill lane/i,0]
 ].find(([re])=>re.test(t))?.[1]
 return match([q?.[0],q?.[13],q?.[17]].join(' '))??match(lands[i][0])??0
}
function paperDoll(t,weapon){
 const colours=['#996035','#be703d','#89848a','#adc1ce','#596fb3','#4d9262','#269da6','#bf3633','#785688','#445f88','#74cce1','#f57529']
 const accent=t>6?'#ffcd68':t===0?'#52301f':colours[t]
 const steel=colours[weapon],metal=colours[t]
 return `<svg viewBox="0 0 124 148" aria-hidden="true" fill="${metal}" stroke-linejoin="round">
 <ellipse cx="57" cy="139" rx="46" ry="5" fill="#402316" opacity=".29"/>
 <g stroke="#192637" stroke-width="1.5">
 <path fill="#722539" d="M56 42L37 51 24 83 7 110 35 106 50 91 61 60Z"/>
 <path fill="#a93835" stroke="none" d="M53 45L33 79 15 104 33 96 48 73Z"/>
 <path d="M64 49L79 72 92 78 87 88 71 80 55 64Z"/><path fill="#503927" d="M89 76l9 5-2 7-10 1-3-7Z"/>
 <path d="M42 77L59 81 49 110 31 130 36 137 29 141 12 129 20 119 28 118 36 99Z"/>
 <path fill="#172337" stroke="none" opacity=".44" d="M42 78L60 82 48 111 29 129 35 137 29 140 13 129 20 119 28 118 36 99Z"/>
 <path fill="#704527" d="M19 118L32 130 37 137 29 141 12 129Z"/>
 <path d="M53 80L68 78 81 103 85 126 73 131 65 108 48 94Z"/>
 <path fill="#55321e" d="M71 122L85 122 90 130 102 133 102 139 76 139Z"/>
 <path d="M67 106L81 102 86 122 72 126Z"/><path fill="#fff" opacity=".3" stroke="none" d="M75 105L80 104 85 121 79 122Z"/>
 <path d="M61 102L71 96 82 100 80 109 69 113Z"/>
 <path d="M43 40L63 37 76 51 70 71 78 86 55 93 34 85 41 65Z"/>
 <path fill="#162137" opacity=".34" stroke="none" d="M46 46L60 50 58 76 52 89 35 84Z"/>
 <path fill="#fff" opacity=".27" stroke="none" d="M61 41L74 51 71 63 63 53Z"/>
 <path fill="#573926" d="M40 68L71 69 72 75 40 74Z"/><path fill="#ffc568" d="M62 68h8v8h-8Z"/>
 <path d="M41 49L55 52 49 69 57 81 45 87 34 70Z"/>
 <path d="M32 54L39 42 51 41 61 54 51 62 34 60Z"/>
 <path stroke="none" fill="#fff" opacity=".27" d="M33 54L40 43 50 42 47 54Z"/>
 <path stroke="${accent}" stroke-width="3" fill="none" d="M35 58L50 60 59 54"/>
 <path d="M37 69L49 65 57 79 45 85Z"/>
 <path fill="#8d2732" d="M53 42L47 18 42 16 26 23 19 36 17 20 30 7 44 5 59 10 63 25Z"/>
 <path fill="#da4b3b" stroke="none" d="M19 23L32 11 46 8 55 10 45 6 30 8 18 20Z"/>
 <path d="M44 36L43 21 51 11 65 10 77 19 79 35 67 46 52 44Z"/>
 <path fill="#fff" opacity=".26" stroke="none" d="M51 12L65 11 76 19 61 21 53 24Z"/>
 <path fill="#152839" d="M57 23L81 21 77 29 62 31Z"/>
 <path stroke="none" fill="#98f1ff" d="M64 25L77 24 72 27 66 27Z"/>
 <path d="M60 29L79 27 77 39 68 46 61 41Z"/>
 <path stroke="#203041" stroke-width="2" d="M66 32L67 39M71 31L72 37"/>
 ${t>6?'<path fill="#ffc862" d="M39 14L52 22 58 19 54 32 46 28Z"/><path fill="#67e0f6" d="M43 51L48 46 53 51 48 56Z"/>':''}
 <g transform="translate(52 85) rotate(32)">
 <path fill="#674424" d="M-15 -2H12V2H-15Z"/><path fill="${steel}" d="M9 -5L${45+weapon} -4  ${56+weapon} 0 ${45+weapon} 5H9Z"/>
 <path fill="#fff" stroke="none" opacity=".5" d="M10 -4L${45+weapon} -3 ${54+weapon} 0H10Z"/>
 <path fill="#ffc767" d="M6 -11H11V11H6Z"/><path fill="${t===0?'#dca571':metal}" d="M-7 -5L0 -6 5 -3 4 5-5 6-9 2Z"/>
 </g></g></svg>`
}
function road(next,url,n,list){
 const island=next?.[0]==='Learning the Ropes',i=locationFor(next),a=equipment('Defence'),w=equipment('Attack'),j=tierData.indexOf(a),ch=chapters.findIndex(c=>c.includes(next))
 const pos=14+69*n/list.length,blade=w[0]===1?tierData[1]:w
 const scene=country(next,i)
 const traveller='<div class="panorama" style="background-image:url(rs3/path'+Math.floor(scene/4)+'.webp);background-position:50% '+(scene%4*100/3)+'%"></div><div class="cutout" role="img" aria-label="'+a[1]+' · '+blade[1]+' sword" style="left:'+pos+'%">'+paperDoll(j,tierData.indexOf(blade))+'</div>'
 const tag=(island?'Tutorial Island':A('Lands/'+i,e(lands[i][0])))+' · '+(next&&state(next)===1?titles()[1]+' · ':'')+A(url,e(next?.[0]||label('Journey')))
 const cta=route==='Home'&&next?A(url,'<small>'+l('Chapter ','Kapitel ')+(ch+1)+' · '+names[ch]+'</small>'+l(n||state(next)?'Continue your journey →':'Start your journey →','Zur Quest →'),'resume'):''
 return '<div class="scenepic road3">'+traveller+'<div class="tag">'+tag+'</div>'+cta+'</div><div class="equip">'+A('Skills/Defence',ico('Defence')+' '+a[1])+A('Skills/Attack',ico('Attack')+' '+blade[1]+' sword')+btn('kit',p.free?l('Free gear','Freie Ausrüstung'):l('All gear','Alle Rüstungen'))+'</div>'
}
function linked(text){
 const parts=String(text).split(linkParts)
 return parts.map((t,i)=>{
 if(!(i%2))return e(t)
 const key=norm(t)
 return dungeonsByName.has(key)?A('Dungeons/'+dungeonsByName.get(key),e(t)):questsByName.has(key)?A('Journey/'+questsByName.get(key),e(t)):placesByName.has(key)?A('Lands/'+placesByName.get(key),e(t)):itemsByName.has(key)?A('Items/'+itemsByName.get(key),e(t)):e(t)
 }).join('')
}
let linkParts,dungeonsByName,questsByName
function refs(){
 dungeonsByName=indexBy(dungeonRows);questsByName=indexBy(quests);placesByName=indexBy(lands);itemsByName=indexBy(vault)
 const options=['cake','egg','ectoplasm',...dungeonRows.map(x=>x[0]),...quests.filter(q=>q[0].length>7).map(q=>q[0]),...lands.map(x=>x[0]),...vault.map(x=>x[0]).filter(t=>/^[\w '-]{5,42}$/.test(t)&&(/ /.test(t)||/^(logs|bones|swordfish|lobster|trout|salmon|coins|tinderbox|chisel|hammer|shovel|spade|bucket|shark|feather|leather|limpwurt|wool)$/i.test(t)))]
 linkParts=new RegExp('\\b('+options.filter(t=>/^[\w '-]+$/.test(t)).sort((a,b)=>b.length-a.length).join('|')+')\\b','gi')
}
const bullets=arr=>'<ul>'+arr.map(t=>'<li>'+linked(t)+'</li>').join('')+'</ul>'
const badge=t=>'<small class="badge">'+t+'</small>'
const access=k=>training[k].free>=basic.caps[k]?l('Free & members','Frei & Mitglieder'):training[k].free?l('Free to level ','Frei bis Stufe ')+training[k].free:l('Members only','Nur Mitglieder')
const past={
Attack:"In the courtyard at Lumbridge, the lesson begins with a wooden dummy. Farther west, the Warriors’ Guild has found a way to make the armour hit back. Leave a suit on its magical animator and you’ll soon discover how well you made it.",
Strength:"The cyclopes upstairs in the Warriors’ Guild guard a curious little blade. A defender sits in the hand where a shield ought to be. To earn one, warriors prove their strength downstairs, heaving shot or balancing great stacks of barrels.",
Defence:"A white shield carries a good deal of history in Falador. When the old order of knights split, the White Knights stayed in the castle and their rivals made a fortress beneath Ice Mountain. The road between them is short enough for a morning’s walk.",
Constitution:"Death keeps an office in a house just north of Draynor Village. For someone with all eternity ahead of him, he has a remarkably full appointment book. An adventurer who runs out of life points may find themselves among his callers.",
Ranged:"In the forests of Tirannwn, an elven archer can begin with a seed. A crystal singer gives it the shape of a bow, complete with its own supply of arrows. After many shots the lovely curved limbs dwindle back to the little seed they came from.",
Magic:"The first Wizards’ Tower brought four orders of wizards together under one roof. The experiment that was to give the world a new way to teleport ended in fire. Beneath the tower south of Draynor, the ruins still hold echoes of the quarrel that followed.",
Prayer:"The monks west of Edgeville will happily show a visitor their altar. Beneath the old city of Senntisten, worship took a rather different turn. There, the followers of Zaros learned prayers that could sap an enemy’s strength and claim it for their own.",
Necromancy:"In the City of Um, the dead go on tending shops, telling stories and losing track of names. Then Rasial began emptying the streets. Each soul you welcome back to the Well of Souls brings a little of the city’s old bustle home.",
Summoning:"Pikkupstix has a house in Taverley and a problem in the attic. The druids’ art of calling creatures from the Spirit Plane is a wonderful thing, right up to the moment a giant wolpertinger takes up residence upstairs.",
Mining:"Deep below the mountains, the River Kelda runs through the dwarven city of Keldagrim. For centuries its mining companies have competed for ore, trade and seats on the Consortium. Even the grand statue by the river is a matter of company politics.",
Smithing:"Doric’s anvil stands a short walk north of Falador. His son Boric went all the way to Keldagrim to learn the family trade. By the time he came home, his father’s little workshop was in desperate need of a good commission.",
Fishing:"The fishermen of Piscatoris had a fine business catching monkfish until the sea trolls came ashore. The colony called in the Wise Old Man of Draynor, who had been hoping to spend his retirement rather more quietly.",
Cooking:"The cook at Lumbridge Castle inherited a kitchen with a reputation to uphold. His ancestor Franizzard once prepared a feast so extraordinary that his family won the right to cook for the dukes. It’s a heavy legacy to carry on a birthday morning.",
Woodcutting:"The hollow trees of Morytania have survived the blight in a peculiar fashion. Their bark comes away in strips that a skilled crafter can stitch into splitbark armour. For a wizard caught in close quarters, a little of the forest can be a comfort.",
Firemaking:"A line of beacons follows the Wilderness border. King Roald had them built so that news of an invasion could travel faster than a rider. Each keeper watches the next hill for the first flicker of orange.",
Crafting:"The goblins of the Dorgeshuun spent generations beneath the earth, where even a lamp is a small treasure. Their artisans learned to work the shells of giant cave creatures into armour and to fashion light from the creatures around them.",
Runecrafting:"For years the great stone ruins scattered across the kingdoms kept their secret. Then a curious talisman turned up in Lumbridge. The wizards of the tower recognised a key to the altars where blank essence takes on the power of a rune.",
Fletching:"On the island of Entrana, the monks inspect visitors for weapons before they board the ship. A traveller with a knife, a string and an eye for a straight branch may still find a way to put a bow together on the far shore.",
Farming:"At Manor Farm, outside East Ardougne, Granny Potterington has more ambitious plans than a few rows of cabbages. Her pens can house everything from rabbits to dragons. She even has buyers willing to take the dragons off your hands.",
Herblore:"The druids of Taverley once held their ceremonies in the stone circle south of Varrock. Dark wizards occupy it now. Kaqemeex still hopes to cleanse the place, and the first step of his plan begins with a potion.",
Hunter:"In the Feldip Hills, an ogre hunter and a brightly coloured bird make an unlikely pair. The bird is a chomp­y. The ogre would very much like it for supper. A puffed-up swamp toad is the bait that brings the two together.",
Agility:"At the Tree Gnome Stronghold, the quickest path between two trees is often several storeys off the ground. The gnomes have strung ropes and nets through their training course, with instructors stationed along the way to encourage the hesitant.",
Thieving:"The cellar of a house in Lumbridge is an unlikely place for a guildhall. Darren Lightfinger sees potential in it. His first recruits have to supply rather more than membership dues if the Thieves’ Guild is ever to expand.",
Slayer:"In the tower overlooking Canifis, a banshee’s scream can undo the bravest warrior. A Slayer master’s most valuable advice before the climb may be two words long. Bring earmuffs.",
Dungeoneering:"The Fremennik have pitched camp outside Daemonheim. Beneath the ruined castle, the halls change between visits. Marmaros and Thok came back with stories of what lies below, though the brothers seldom agree on who did the heroic part.",
Divination:"When Guthix died, wounds opened in the world. The pale lights that drift around them carry fragments of his memories. The first diviners set out to gather those fragments and return them to the rifts.",
Invention:"The dwarves of Keldagrim and the cave goblins of Dorgesh-Kaan each built machines far below the surface. Doc’s workshop near Falador offers an inventor a rare chance to learn from both traditions, provided they can bear to pull a few perfectly good tools apart.",
Archaeology:"The dig east of Varrock began with students sitting exams and sifting soil. Beneath their feet lay the capital of the Zarosian Empire. At Kharid-et, a battered piece of military equipment can tell you who once stood watch at its gates.",
Construction:"The estate agents of Gielinor sell a curious sort of real estate. A house can stand beyond a portal in Rimmington one day and be reached from a different town the next. At Fort Forinthry, every wall you raise stays firmly on the Wilderness frontier."
}
function trainingPage(s,k,book,needed){
 const d=training[k]
 const guide=box(ico(k)+e(skillName(k))+' '+l('guide','Ratgeber')+badge(access(k)),'<p>'+linked(s[2+Number(de)])+'</p><b>'+l('Bring','Mitnehmen')+'</b> · '+linked(d.bring))
 const trainingText=fold(l('Skill explained · lore & mechanics','Geschichte und Mechanik'),'<p class="opening">'+linked(past[k])+'</p><h3>'+l('How it works','Mechanik')+'</h3><p>'+linked(d.lore)+'</p><p>'+linked(s[4+Number(de)])+'</p>')+
 fold(l('Beginner tutorial','Einstieg')+' · '+skillName(k),shot(k)+d.steps.map((t,i)=>'<p><b>'+(i+1)+'.</b> '+linked(t)+'</p>').join(''))+
 fold(l('Practical tips','Praktische Tipps')+' · '+d.tips.length+l(' lessons',' Lektionen'),bullets(d.tips))
 const filters='<div class="tools course"><label>'+l('Level','Stufe')+' <input id="myLevel" type="number" min="1" max="'+basic.caps[k]+'" value="'+level(k)+'"></label><select aria-label="Show" id="showLevels">'+[l('Full route','Alle Stufen'),l('My level','Meine Stufe'),l('From my level','Ab meiner Stufe')].map(opt).join('')+'</select><label><input id="free" type="checkbox"> '+l('Free only','Nur kostenlos')+'</label></div><div id="courses"></div>'
 return '<div class="columns"><div>'+guide+trainingText+fold(l('What each level unlocks','Freischaltungen nach Stufe'),'<div id="unlockBox"></div>')+(book||['Prayer','Magic','Agility'].includes(k)?grimoire(k):'')+filters+'<p class="muted">'+l('Highlighted methods fit the level above. Overlapping ranges are alternatives.','Markierte Methoden passen zur Stufe. Überlappungen zeigen Alternativen.')+'</p>'+''+'</div><aside>'+box(l('Training tips','Trainingstipps'),linked(s[6+Number(de)])+(book?'<p>'+A('Powers/'+book,label('Powers')+' →','secondary')+'</p>':''))+calculator()+box(l('Quests that need this skill','Quests mit dieser Voraussetzung'),fold(needed.length+' Quests',needed.map(q=>'<div class="line">'+q[15][k]+' · '+qlink(q[0])+'</div>').join('')||'✓'))+box(l('Further reading','Mehr erfahren'),d.sources.map(slug=>wiki(slug,slug.replaceAll('_',' '))).join(' · ')+' · '+A('Skills',label('Skills')))+'</aside></div>'
}
function courses(){
 if(!$('#courses'))return
 function draw(){
  const n=+$('#myLevel').value,sel=+$('#showLevels').value,free=$('#free').checked,d=training[sub]
  $('#courses').innerHTML=d.routes.map(([lo,hi,title,place,m,text])=>{
   if(free&&(m||lo>d.free))return ''
   if(free)hi=Math.min(hi,d.free)
   const fit=n>=lo&&n<=hi
   if((sel===1&&!fit)||(sel===2&&hi<n))return ''
   return '<details class="entry '+(fit?'now':'')+'"><summary><b>Lv '+lo+'–'+hi+'</b><span>'+e(title)+'</span>'+badge(m?l('Members','Mitglieder'):l('Free','Frei'))+'</summary><div class="inside"><h3>'+linked(place)+'</h3>'+linked(text)+'</div></details>'
  }).join('')||panel(l('No matching method at this level. Switch to Full route or clear Free only.','Keine passende Methode. Wähle alle Stufen oder deaktiviere den Filter.'))
 }
 $('#myLevel').oninput=$('#showLevels').onchange=$('#free').onchange=draw;draw()
}
const prologues=[
 'Start close to Lumbridge and Burthorpe. Learn how to gather supplies, talk to townsfolk and use your first combat abilities.',
 'Take your tools to the mines and meet the guilds. Activate lodestones as you go so the next trip takes seconds.',
 'Prepare for longer expeditions. Bring food and a way home before setting sail or entering a dangerous lair.',
 'Old allies open new routes. Follow the stories of the guilds and kingdoms and check your skill requirements before leaving town.',
 'Legends lead beyond the familiar roads. Expect longer puzzles and tough fights. Bank spare supplies between stages.',
 'Follow the threads that tie the kingdoms together. Finish earlier stories before tackling these turning points.',
 'The Sixth Age begins. Explore the gods’ return and decide which of their followers deserve your trust.',
 'New threats reach Misthalin. Establish a foothold at Fort Forinthry and explore the City of Um.',
 'Limited-time stories and holiday adventures. Some are only playable during their event.'
]
function task(t,key){
 return '<label class="check"><input type="checkbox" data-mark="'+key+'" '+(p.marks[key]?'checked':'')+'><span>'+t+'</span></label>'
}
function quoteFor(q,g){
 if(!g.quote)return ''
 const [who,line]=g.quote
 const person=people.find(r=>norm(r[0].split(' (')[0])===norm(who)&&r[5].includes(q[0]))
 return '<div class="speech">'+(person?A('NPCs/'+person[3],face(person)):'')+'<div><q>'+e(line)+'</q><small>— '+(person?A('NPCs/'+person[3],e(who)):e(who))+' · '+wiki(g.transcript||g.source,'Transcript (spoilers)')+'</small></div></div>'
}
const states=['NOT_STARTED','STARTED','COMPLETED']
const state=q=>done(q[0])?2:['STARTED','IN_PROGRESS'].includes(p.quests[norm(q[0])])?1:0
const titles=()=>[l('Not started','Nicht begonnen'),l('In progress','In Arbeit'),l('Completed','Abgeschlossen')]
function journal(q,i){
 const g=walks[i],all=chapters.flat(),idx=all.indexOf(q),ch=chapters.findIndex(c=>c.includes(q))
 const series=all.filter(x=>q[10]&&x[10]===q[10])
 const title=q[0],os=basic.related[title]
 const stage=g.steps.map(([name,lines],a)=>fold((a+1)+' · '+e(name),lines.map((t,b)=>task(linked(t),'walk-'+i+'-'+a+'-'+b)).join(''))).join('')
 const status='<div class="statuses" role="group" aria-label="Quest status">'+titles().map((t,j)=>'<button data-act="quest:'+i+':'+j+'" aria-pressed="'+(j===state(q))+'">'+t+'</button>').join('')+'</div>'
 const levels=Object.entries(q[15]).map(([s,v])=>basic.caps[s]?A('Skills/'+s,(level(s)>=v?'✓ ':'')+ico(s)+' '+skillName(s)+' '+v):v+' QP')
 const items=i===0?linked('Egg, bucket of milk, pot of flour'):(q[18]||[]).map(([line,ids])=>itemLine(line,ids)).join(' · ')
 const nav=(n,d)=>all[n]?A('Journey/'+quests.indexOf(all[n]),(d?'':'← ')+e(all[n][0])+(d?' →':'')):'<i></i>'
 const article='<p class="facts">'+[q[7],q[11],q[6]?l('Members','Mitglieder'):l('Free','Frei'),q[5]+' QP',q[2]].filter(Boolean).map(e).join(' · ')+'</p><p class="opening">'+linked(l(q[3],q[4]||q[3]))+'</p>'+quoteFor(q,g)+status+
 '<h3>'+l('Where to start','Startpunkt')+'</h3><p>'+linked(q[17]||q[13])+'</p>'+
 (items?'<p><b>'+l('Bring','Mitnehmen')+'</b> · '+items+'</p>':'')+
 (g.recommended?.length?fold(l('Useful supplies','Empfohlene Ausrüstung'),bullets(g.recommended)):'')+
 '<h3>'+l('Level targets','Stufen')+'</h3><p>'+(levels.join(' · ')||l('No minimum level listed.','Keine Mindeststufe angegeben.'))+'</p>'+
 '<h3>'+l('Earlier quests','Vorherige Quests')+'</h3><p>'+(q[8].map(t=>(done(t)?'✓ ':'')+qlink(t)).join(' · ')||l('No earlier quests listed.','Keine vorherigen Quests angegeben.'))+'</p>'+
 (g.requirements?.length?fold(l('All requirements','Alle Voraussetzungen'),bullets(g.requirements)):'')+
 '<p><b>'+l('Combat','Kampf')+'</b> · '+e(q[12]||'—')+'</p><h3>'+l('Rewards','Belohnungen')+'</h3>'+bullets(g.rewards)+
 '<div class="qnav">'+wiki(q[14]+'/Quick_guide',l('Quick guide','Kurzanleitung'))+wiki(q[14],l('Full walkthrough','Komplettlösung'))+'</div><div class="qnav">'+nav(idx-1,false)+nav(idx+1,true)+'</div>'
 return '<p>'+A('Journey','← '+label('Journey'))+' &nbsp; / &nbsp; '+l('Chapter ','Kapitel ')+(ch+1)+' · '+names[ch]+'</p><div class="columns reading"><div>'+box((idx+1)+'. &nbsp;'+e(title),article)+'<h2>'+l('Walkthrough','Komplettlösung')+'</h2>'+stage+
 '<small>'+wiki(g.source||q[14],'RuneScape Wiki contributors')+' · CC BY-NC-SA 3.0</small></div><aside>'+box(names[ch],photo('Journey',i)+'<p>'+e(prologues[ch])+'</p>'+e(q[9])+(os?'<p><a href="index.html#quests/'+e(os)+'">Old School →</a></p>':''))+cast(title)+
 (series.length>1?box(e(q[10]),series.map(x=>'<div class="line">'+(done(x[0])?'✓ ':'')+(x===q?e(x[0]):qlink(x[0]))+'</div>').join('')):'')+'</aside></div>'
}
function chapterCard(q){
 const i=quests.indexOf(q)
 return A('Journey/'+i,photo('Journey',i)+'<strong>'+e(q[0])+'<small>'+[q[7],q[11],q[6]?l('Members','Mitglieder'):l('Free','Frei'),q[5]+' QP'].filter(Boolean).map(e).join(' · ')+'</small></strong><b class="s'+state(q)+'">'+titles()[state(q)]+'</b>','walkline')
}
function journey(){
 if(sub&&quests[+sub])return journal(quests[+sub],+sub)
 const {next,url}=progressInfo()
 const select=(id,t,options)=>'<select id="'+id+'" aria-label="'+t+'">'+opt(t,'')+options.map(([a,b])=>opt(a,b)).join('')+'</select>'
 const options=i=>[...new Set(quests.map(q=>q[i]).filter(Boolean))].sort().map(x=>[x,x])
 main.innerHTML=box(l('From Lumbridge to the quest cape','Von Lumbridge zum Quest-Umhang'),'<div class="qnav"><div>'+l('Next quest','Nächste Quest')+' · '+A(url,e(next?.[0]||'✓'))+'</div><button id="az" aria-pressed="false">A–Z</button></div><form class="tools" id="sorts">'+select('status',l('All progress','Fortschritt'),titles().map((x,i)=>[x,i]))+select('account',l('All accounts','Alle Konten'),[[l('Free','Frei'),0],[l('Members','Mitglieder'),1]])+select('difficulty',l('All difficulties','Alle Schwierigkeiten'),options(7))+'<button type="reset">'+l('Reset','Zurücksetzen')+'</button><input type="search" id="filter" aria-label="Quest" placeholder="'+l('Find a quest…','Quest suchen…')+'">'+select('series',l('All storylines','Alle Questreihen'),options(10))+'</form><small id="count"></small>')+'<div id="list"></div>'
 let alpha=false
 const draw=()=>{
 const val=id=>$('#'+id).value,s=norm(val('filter')),ok=(id,v)=>!val(id)||val(id)===String(v)
 const list=quests.filter(q=>ok('status',state(q))&&ok('account',+q[6])&&ok('difficulty',q[7])&&ok('series',q[10])&&norm(q[0]+q[10]+q[13]).includes(s))
 $('#count').textContent=list.length+' / '+quests.length+' Quests'
 $('#az').setAttribute('aria-pressed',alpha)
 $('#list').innerHTML=(alpha?list.sort((a,b)=>a[0].localeCompare(b[0])).map(chapterCard).join(''):chapters.map((chap,i)=>{
 const filtered=chap.filter(q=>list.includes(q))
 return filtered.length?fold('<small class="chapter">'+l('Chapter ','Kapitel ')+(i+1)+'</small> '+names[i]+badge(chap.filter(q=>done(q[0])).length+' / '+chap.length),'<p>'+e(prologues[i])+'</p>'+filtered.map(chapterCard).join(''),!!s||!!val('series')):''
 }).join(''))||empty()}
 $('#az').onclick=()=>{alpha=!alpha;draw()}
 $('#sorts').onsubmit=ev=>ev.preventDefault()
 $('#sorts').onreset=()=>{alpha=false;setTimeout(draw)}
 $('#sorts').oninput=draw;draw()
}
function fieldCard(k,r,i){
 const g=field[k][i]
 const pic=g.image||g.map
 return A(k+'/'+i,(pic?'<img loading="lazy" src="'+e(pic)+'" alt="">':'')+'<strong>'+e(r[0])+'</strong><small>'+e(g.travel[0]?.startsWith('Location')?g.travel[0]:r[4])+'</small>','fieldcard')
}
function fieldPage(k,r,i){
 const g=field[k][i]
 const boss=k==='Bosses'
 const related=boss?g.dungeons:g.bosses,other=boss?'Dungeons':'Bosses'
 const art=(pic,caption)=>'<figure><a href="'+e(pic)+'" target="_blank"><img src="'+e(pic)+'" alt="'+e(r[0])+'"></a><figcaption>'+caption+'</figcaption></figure>'
 const topics=related.map(id=>A(other+'/'+id,e(bestiary[other][id][0]),'line')).join('')
 return '<div class="columns reading"><div>'+box(e(r[0]),'<p>'+linked(g.intro)+'</p>'+(boss?'<small>'+e(r[2])+'</small>':''))+
 (g.travel.length?box(l('How to get there','Anreise'),g.travel.map(t=>'<p>'+linked(t)+'</p>').join('')):'')+
 (g.mechanics.length?box(boss?l('How to fight','Kampfablauf'):l('Inside the dungeon','Im Verlies'),'<ol>'+g.mechanics.map(t=>'<li>'+linked(t)+'</li>').join('')+'</ol>'):'')+
 (g.lore.length?fold(l('History and lore','Geschichte'),g.lore.map(t=>'<p>'+linked(t)+'</p>').join('')):'')+
 '<small>'+wiki(g.source,'RuneScape Wiki contributors')+' · CC BY-NC-SA 3.0'+(g.community?' · '+wiki(g.community,'PvM Encyclopedia'):'')+'</small></div><aside>'+
 (g.image?art(g.image,e(r[0])):'')+(g.map?box(l('Area map','Gebietskarte'),art(g.map,g.mapCredit?wiki(g.mapCredit,'RuneScape Wiki map')+' · '+l('Marker shows the area. Follow the directions for the entrance.','Der Marker zeigt das Gebiet. Beachte die Wegbeschreibung.') :e(r[0]))):'')+
 (topics?box(label(other),topics):'')+(g.quests.length?box(l('Related quests','Quests'),g.quests.map(q=>'<p>'+qlink(q)+'</p>').join('')):'')+box(l('Prepare','Vorbereitung'),A('Combat',label('Combat'))+' · '+A('Skills/Prayer',skillName('Prayer'))+' · '+A(other,label(other)))+'</aside></div>'
}
let sprites
function itemIcon(i){
 if(sprites.includes(','+i+','))return '<span class="inventory"><i style="background-image:url(rs3/bags/'+Math.floor(i/400)+'.webp);background-position:-'+i%20*40+'px -'+Math.floor(i%400/20)*40+'px"></i></span>'
 const r=vault[i]
 return '<span class="inventory"><img loading="lazy" src="https://secure.runescape.com/m=itemdb_rs/obj_sprite.gif?id='+r[5][0]+'" data-item="'+i+'" alt=""></span>'
}
function goodsCard(r,i){
 return A('Items/'+i,itemIcon(i)+'<span>'+e(r[0])+'<small>'+r[4]+' · '+(r[5][1]!=null?fmt(r[5][1])+' GP':'—')+'</small></span>')
}
function guideSupply([paragraphs,lists]){
 const titles={Requ:'Making it',Sour:'Drops & sources',Sell:'Shops',Loca:'Where to find it',Prod:'Used to make'}
 return paragraphs.filter(t=>!t.startsWith('†')).map(t=>'<p>'+linked(t)+'</p>').join('')+Object.entries(lists).map(([k,a])=>fold(titles[k],bullets(a),k==='Requ'||k==='Sell')).join('')
}
function inventoryPage(i){
 const [name,slug,desc,,kind,[id,price,limit,low,high,value]]=vault[i]
 const uses=quests.filter(q=>q[18]?.some(([,ids])=>ids.includes(i)))
 const article=slug||encodeURIComponent(name.replaceAll(' ','_'))
 if(!itemData[i])api('article?name='+encodeURIComponent(name)).then(r=>{
 if(r.paragraphs?.length){
  itemData[i]=[r.paragraphs,{}]
  if(route==='Items'&&+sub===i&&$('#moreInfo'))$('#moreInfo').innerHTML=guideSupply(itemData[i])
 }
 }).catch(()=>{})
 return '<div class="columns reading"><div>'+box(itemIcon(i)+e(name)+badge(kind),'<p><em>'+e(desc)+'</em></p><div id="moreInfo">'+(itemData[i]?guideSupply(itemData[i]):'')+'</div>')+
 itemAdvice(i)+(uses.length?box(l('Pack for these quests','Für diese Quests einpacken'),uses.map(q=>qlink(q[0])).join(' · ')):'')+
 '<small>'+wiki(article,'RuneScape Wiki contributors')+' · CC BY-NC-SA 3.0</small></div><aside>'+box('Grand Exchange','<p data-cost="'+id+'">'+(price!=null?fmt(price)+' GP':'—')+' · 27 Dec 2026</p>'+btn('price:'+id,l('Refresh price','Preis aktualisieren'))+'<p>'+l('Buy limit','Kauflimit')+' · '+(limit??'—')+'</p>'+wiki('https://secure.runescape.com/m=itemdb_rs/viewitem?obj='+id,'Grand Exchange'))+
 box(l('Item value','Gegenstandswert'),[['Base',value],['Low Alchemy',low],['High Alchemy',high]].filter(r=>r[1]!=null).map(([k,v])=>'<p>'+k+' · '+fmt(v)+' GP</p>').join('')+A('Skills/Magic',ico('Magic')+' '+skillName('Magic')))+'</aside></div>'
}
function itemAdvice(i){
 const n=vault[i][0]
 const help=[
 [/\bpickaxe\b/i,'Mining','Put the pickaxe on your tool belt before you visit a mine. Check its Mining requirement in the skill guide. Your Attack level only matters if you want to wield it as a weapon.'],
 [/\bhatchet\b/i,'Woodcutting','Add a usable hatchet to the tool belt, then select a tree to start cutting. Bank your logs for Firemaking or Fletching.'],
 [/\bseed$/i,'Farming','Check the patch type and Farming requirement before travelling. Weed the patch, apply compost and use the seed on it with a seed dibber.'],
 [/\bpouch$/i,'Summoning','Check the Summoning requirement on the pouch before buying. Summoning a familiar uses the pouch and costs Summoning points. Recharge at an obelisk.'],
 [/^(?:copper|tin|iron|mithril|adamantite|runite|gold|silver|bronze|steel|adamant|rune|bane|elder rune|necronium|orikalkum) (ore|bar)$/i,'Smithing','Check the furnace interface for the metal and any other ores needed. Store compatible materials in the metal bank. Use the forge to start a project and the anvil to shape it.'],
 [/\b(boots|helm|platebody|shield|platelegs|chainbody)\b/i,'Defence','Inspect the equipment requirements before buying. Match your armour to the style you train and compare its armour rating and bonuses with the gear you already own.'],
 [/\b(potion|brew|restore|overload|antipoison).*\(\d\)$/i,'Herblore','The number in brackets is the dose count. Compare the price per dose before buying and ask a decanting NPC to combine partially used containers.'],
 [/\b(salvage)\b/i,'Invention','Compare the High Alchemy value after rune costs with the sale price. If you have Invention unlocked, check which components you could get from disassembly before selling.'],
 [/\(unchecked\)$/i,'Farming','Check the animal before putting it into a suitable pen. If you plan to sell it on the Grand Exchange, leave it unchecked.'],
 [/\b(rune|runes)$/i,'Magic','Check the spellbook for the number of runes per cast before stocking up. A staff that supplies the right element can save backpack space.'],
 [/\b(logs)$/i,'Fletching','Use the logs with a knife to check which products your level allows. Keep logs for Firemaking if you still need to train it.'],
 [/^(?:.*bones|(?:impious|accursed|infernal|searing|tortured) ashes)$/i,'Prayer','Check the item interaction first. Bones can be buried and demonic ashes scattered. An altar can give you more experience per offering.'],
 [/\b(unstrung)\b/i,'Fletching','Check the make interface for the matching string and skill requirement. String one item before buying supplies for a whole batch.'],
 [/\braw (salmon|trout|shrimp|shark|lobster|swordfish|tuna|herring|cod|sardine|monkfish)/i,'Cooking','Use the raw fish on a range and select the quantity. At low levels some fish may burn, so take a few extra when cooking for a quest.']
 ]
 const tip=help.find(([re])=>re.test(n))
 const family=t=>t.toLowerCase().replace(/\s*(\(\d+\)|\+ \d+|\(broken\)|\(unf\))$/,'').replace(/^raw /,'')
 const base=family(n),others=vault.flatMap(([t],j)=>j!==i&&family(t)===base?[A('Items/'+j,itemIcon(j)+' '+e(t),'line')]:[])
 return (tip?box(A('Skills/'+tip[1],ico(tip[1])+' '+skillName(tip[1])),linked(tip[2])):'')+(others.length?box(l('Related items','Ähnliche Gegenstände'),others.join('')):'')
}

const title=()=>''
const empty=()=>'<p>'+l('No results. Try a shorter name.','Keine Treffer. Versuche einen kürzeren Namen.')+'</p>'
function toolbar(options){return '<div class="tools"><input type="search" id="filter" placeholder="'+l('Filter by name…','Nach Name filtern…')+'" aria-label="Filter">'+(options.length?'<select id="status" aria-label="Filter group">'+options.map(opt).join('')+'</select>':'')+'</div><div id="list"></div>'}
function bind(draw){$('#filter').oninput=draw;if($('#status'))$('#status').onchange=draw;draw()}

function xp(s,n){
 if(s==='Invention')return basic.inv[n]
 let points=0;for(let i=1;i<n;i++)points+=Math.floor(i+300*2**(i/7))
 return Math.floor(points/4)
}

function guideList(k){
 return guides.filter(g=>g[0]===k).map(g=>fold(e(g[1+Number(de)]),'<p>'+e(g[3+Number(de)])+'</p>'+wiki(g[5])+(g[6]?' · '+qlink(g[6]):''))).join('')
}
function mark(key){
 return '<label class="row"><input type="checkbox" data-mark="'+e(key)+'" '+(p.marks[key]?'checked':'')+'> '+l('Completed','Abgeschlossen')+'</label>'
}
function planner(){
 const utc=new Date(),date=utc.toISOString().slice(0,10),week=new Date(+utc-(utc.getUTCDay()+4)%7*86400000).toISOString().slice(0,10)
 return title()+'<p>'+date+' UTC · '+l('Personal reminders. Choose your own goals for each period.','Persönliche Erinnerungen. Wähle deine Ziele für jeden Zeitraum.')+'</p><div class="grid">'+[[l('Daily','Täglich'),date,'Player-owned port','Player-owned farm'],[l('Weekly','Wöchentlich'),week,'Penguin Hide and Seek','Tears of Guthix'],[l('Monthly','Monatlich'),date.slice(0,7),'God Statues','Giant Oyster']].map(([t,id,...tasks])=>panel('<h2>'+t+'</h2>'+tasks.map(k=>'<div class="line">'+wiki(k,k)+mark(id+k)+'</div>').join(''))).join('')+'</div>'+guideList('Activities')
}
function character(){
 return title()+panel('<form id="sync" class="tools"><input required pattern="[a-zA-Z0-9 _\\-]{1,12}" maxlength="12" value="'+e(name)+'" placeholder="'+l('RS3 display name','RS3-Anzeigename')+'" aria-label="RS3" id="username"><button class="primary">'+l('Sync character','Synchronisieren')+'</button>'+btn('local',l('Open locally','Lokal öffnen'))+'</form><p id="result">'+l('Sync looks up public Jagex data and replaces imported skills and matching quest statuses for this name. Manual progress stays in this browser.','Der Abruf übernimmt öffentliche Jagex-Werte für diesen Namen und ersetzt passende Stufen und Queststände. Manuelle Daten bleiben im Browser.')+'</p>')+
 panel('<div class="bar"><h2>'+e(name||l('Local profile','Lokales Profil'))+'</h2><b>'+quests.filter(q=>done(q[0])).length+' / '+quests.length+' '+l('quests','Quests')+(p.qp!=null?' · '+p.qp+' QP':'')+'</b></div><p class="muted">'+(p.synced?l('Last sync','Letzter Abruf')+' · '+e(new Date(p.synced).toLocaleString()):'')+'</p><div class="grid">'+skills.map(([k])=>'<label class="topic">'+ico(k)+'<b>'+e(skillName(k))+'</b><input style="width:80px" type="number" min="1" max="'+basic.caps[k]+'" data-level="'+k+'" value="'+level(k)+'"></label>').join('')+'</div>')
}
function useName(n){name=n;store('name',name);p=profile()}
async function sync(ev){
 ev.preventDefault()
 const n=$('#username').value.trim(),out=$('#result')
 if(!n)return
 out.textContent=l('Checking Jagex…','Abruf läuft…')
 const submit=ev.target.querySelector('button');submit.disabled=true
 try{
 const res=await api('player?name='+encodeURIComponent(n))
 if(!out.isConnected)return
 const found=Object.entries(res.skills||{}).map(([k,v])=>[skills.find(([s])=>[norm(s),s==='Constitution'?'hitpoints':s==='Runecrafting'?'runecraft':''].includes(norm(k)))?.[0],v]).filter(([s,v])=>s&&v?.level>0)
 const questsFound=Object.values(res.quests||{}).filter(x=>x.title&&x.status)
 if(!found.length&&!questsFound.length)throw Error()
 useName(n)
 for(const [s,v] of found){p.levels[s]=Math.min(basic.caps[s],v.level);p.xp[s]=v.fine_xp/10}
 for(const q of questsFound){const k=norm(q.title);p.quests[k]=q.status;p.meta[k]=q}
 if(res.qp!=null)p.qp=res.qp
 p.synced=Date.now();save();await render()
 if($('#result'))$('#result').textContent=found.length+' '+label('Skills')+' · '+questsFound.length+' '+l('quest records received','Questdaten erhalten')
 }catch{out.textContent=l('No public data returned. Check spelling and privacy, or open a local profile. No progress changed.','Keine öffentlichen Daten erhalten. Prüfe Name und Freigabe oder öffne ein lokales Profil. Keine Änderung.')}
 finally{submit.disabled=false}
}
function record(k,r,i,open=false){
 const [n,slug,desc,pic,group,extra]=r
 const src=k==='Lands'&&regions.includes(i)?'rs3/places/'+i+'.webp':media[k+i]?'rs3/photos/'+k+i+'.webp':pic?.startsWith('/images/')?'https://runescape.wiki'+pic:k==='Items'&&pic?'https://runescape.wiki/images/'+encodeURIComponent(pic.replaceAll(' ','_')):''
 const qMatches=[],text=e(desc)
 const picture=src?'<img loading="lazy" src="'+e(src)+'" alt="">':''
 let body=(k==='Lands'&&open&&src?'<img class="atlasPic" src="'+e(src)+'" alt="">':'')+'<p>'+text+'</p>'

 if(k==='Items'&&open){
 const uses=quests.filter(q=>q[18]?.some(([,ids])=>ids.includes(i)))
 if(uses.length)body+=fold(l('Needed for','Benötigt für'),uses.map(q=>qlink(q[0])).join(' · '))
 }
 if(k==='Items'&&!open)body+=A('Items/'+i,l('Item & quest uses','Gegenstand und Quests'))
 if(k==='Items')body+='<p>'+l('Buy limit','Kauflimit')+' · '+(extra[2]||'—')+'</p><p data-cost="'+extra[0]+'">'+l('GE snapshot · 27 Dec 2026','Markthalle · Stand 27.12.2026')+' · '+(extra[1]!=null?fmt(extra[1])+' GP':'—')+'</p>'+btn('price:'+extra[0],l('Refresh price','Preis aktualisieren'))+' &nbsp; '
 if(k==='Achievements')body+=(extra?qlink(extra):'')+mark(slug||n)
 if(k==='Pets')body+=mark('pet'+n)
 if(k==='Pets'||k==='Lands'||k==='Bosses'){
  const related=quests.filter(q=>q[0].length>=5&&desc.includes(q[0]))
  if(related.length)body+='<p>'+related.map(q=>qlink(q[0])).join(' · ')+'</p>'
 }
 if(k==='Lands'||k==='NPCs'){
 const links=quests.filter(q=>q[13].split(' · ').includes(n)||qMatches.includes(q[0])).map(q=>qlink(q[0]))
 if(links.length)body+='<p>'+links.join(' · ')+'</p>'
 }
 const t=(k==='Lands'&&open?'':picture)+'<span>'+e(n)+'<small>'+e(group)+(k==='Achievements'?' · '+text:k==='Items'&&extra[1]!=null?' · '+fmt(extra[1])+' GP · 27.12.26':'')+'</small></span>'
 return fold(t,body+wiki(slug||encodeURIComponent(n.replaceAll(' ','_')),k==='Items'?l('Sources & crafting','Herkunft und Herstellung'):k==='News'?l('Read news','Meldung lesen'):k==='Polls'?l('Archive','Archiv'):null),open)
}
function folioPage(k,r,i,d){
 const pet=k==='Pets',[n,slug,desc]=r
 const src=pet?d.image:regions.includes(i)?'rs3/places/'+i+'.webp':media[k+i]?'rs3/photos/'+k+i+'.webp':''
 const picture=(src,title)=>src?'<a class="plate" target="_blank" rel="noopener" href="'+e(src)+'"><img src="'+e(src)+'" alt="'+e(title)+'"></a>':''
 const paragraphs=lines=>(lines||[]).map(t=>'<p>'+linked(t)+'</p>').join('')
 const nearby=quests.filter(q=>q[13].includes(n)||q[17]?.includes(n)||q[3].includes(n))
 const notes=d.notes?.length?box(pet?l('Keeping your pet','Pflege'):l('While you’re here','Vor Ort'),paragraphs(d.notes)):''
 const credit='<small>'+wiki(slug,'RuneScape Wiki contributors')+' · CC BY-NC-SA 3.0 · © Jagex</small>'
 const art=picture(src,n)
 const map=d.map?box(l('On the map','Auf der Karte'),picture(d.map,n+' · Map')+'<small>'+(d.mapCredit?e(d.mapCredit)+' · ':'')+wiki('World_map','World map')+'</small>'):''
 return '<div class="columns folios"><div>'+box(e(n),'<p class="opening">'+linked(d.intro)+'</p>'+(pet?'':art)+paragraphs(d.lore)+'<h3>'+ (pet?l('How to obtain','So bekommst du es'):l('Getting there','Anreise'))+'</h3>'+paragraphs(pet?d.obtain:d.travel)+credit)+notes+'</div><aside>'+ (pet?box(e(r[4]),art+'<p>'+linked(desc)+'</p>'+mark('pet'+n).replace(l('Completed','Abgeschlossen'),l('Collected','Gesammelt'))):map)+(!pet&&nearby.length?box(l('Local quests','Quests vor Ort'),nearby.map(q=>'<div class="line">'+qlink(q[0])+'</div>').join('')):'')+'</aside></div>'
}
async function directory(k,token){
 const rows=await data(k)
 const folios=k==='Pets'?await data('companions'):k==='Lands'?await data('atlas'):null
 const fieldMode=k==='Bosses'||k==='Dungeons'
 if(fieldMode&&!field){
  const [detail,Bosses,Dungeons]=await Promise.all(['encounters','Bosses','Dungeons'].map(data))
  field=detail;bestiary={Bosses,Dungeons}
 }
 if(k==='Items'&&!itemData)itemData=await data('supply')
 if(token!==serial)return
 const tabs=[...new Set(rows.map(r=>r[4]).filter(Boolean))]
 const npc=k==="NPCs", gallery=["Lands","Pets","Bosses"].includes(k)
 const nav=groups.World.includes(k)?'<div class="world">'+groups.World.map(t=>A(t,label(t),t===k?"primary":"quiet")).join("")+"</div>":""
 const filtered=tabs.length>1&&tabs.length<150&&k!=='News'
 const id=sub!==''&&rows[+sub]?+sub:-1
 if(id>=0){main.innerHTML=nav+A(k,'← '+label(k))+(folios?folioPage(k,rows[id],id,folios[id]):fieldMode?fieldPage(k,rows[id],id):k==="Items"?inventoryPage(id):npc?biography(rows[id]):record(k,rows[id],id,true));return}
 const tips=npc||fieldMode?'':guideList(k)
 main.innerHTML=nav+(tips?fold(l('Field guides','Ratgeber'),tips):'')+
 (k==='Polls'?'<p>'+l('Historical Player Power votes, 2014–2023.','Archivierte Player-Power-Umfragen, 2014–2023.')+'</p>':'')+
 (k==='News'?'<div class="bar"><small id="fresh">'+l('Saved news','Gespeicherte Meldungen')+'</small>'+wiki('https://rs.runescape.com/en/news',l('Official news','Offizielle Nachrichten'))+'</div>':'')+
 (de?'<p class="muted">Originalnamen und Archivtexte sind auf Englisch.</p>':'')+
 toolbar(npc?[l('All characters','Alle Charaktere'),l('Unlocked lore','Freigeschaltet'),l('Locked lore','Gesperrt')]:filtered?[l('All groups','Alle Gruppen'),...tabs]:[])
 let page=0,all=rows
 function draw(){
 const s=norm($('#filter').value),v=+$('#status')?.value
 const list=all.filter(r=>(!v||(npc?Object.keys(r[6]).some(q=>done(q)===(v===1)):r[4]===tabs[v-1]))&&(!s||norm(r[0]+' '+r[4]+' '+(npc?r[5].join(' '):'')+(k==='Achievements'?r[2]:'')).includes(s)))
 if(npc)list.sort((a,b)=>a[0].localeCompare(b[0]))
 const pager='<div class="tools">'+(page?btn('back','←'):'')+'<small>'+fmt(list.length)+' '+l('results','Treffer')+' · '+(page+1)+' / '+Math.max(1,Math.ceil(list.length/30))+'</small>'+(page*30+30<list.length?btn('more','→'):'')+'</div>'
 $('#list').innerHTML=pager+'<div class="'+(k==='Items'?'goods':npc||gallery||fieldMode?'grid':'')+'">'+list.slice(page*30,page*30+30).map(r=>fieldMode?fieldCard(k,r,all.indexOf(r)):k==='Items'?goodsCard(r,all.indexOf(r)):npc?npcCard(r):gallery?A(k+'/'+all.indexOf(r),(k==='Pets'?'<img class="petThumb" loading="lazy" src="'+e(folios[all.indexOf(r)].image)+'" alt="">':photo(k,all.indexOf(r))||tile(k))+'<span><strong>'+e(r[0])+'</strong><small>'+e(r[4])+'</small></span>','sectionlink'):record(k,r,all.indexOf(r))).join('')+'</div>'+pager
 $('#list').querySelectorAll('button[data-act=back],button[data-act=more]').forEach(b=>b.onclick=()=>{page+=b.dataset.act==='back'?-1:1;draw();$('#filter').scrollIntoView()})
 }
 bind(()=>{page=0;draw()})
 if(k==='News')try{const fresh=await api('news');if(token===serial&&fresh.length){all=fresh;$('#fresh').textContent='Jagex · '+new Date().toLocaleTimeString();draw()}}catch{}
}
async function search(token){
 const term=norm(sub)
 main.innerHTML=title()+'<p>'+e(sub)+'</p>'
 if(!term)return
 const sets=await Promise.all(books.map(k=>data(k)))
 if(token!==serial)return
 let n=0
 function matches(k,list,fields,slug=i=>i){
 const found=list.flatMap((r,i)=>norm(fields(r)).includes(term)?[[r,i]]:[]).sort(([a],[b])=>Number(norm(b[0]).startsWith(term))-Number(norm(a[0]).startsWith(term)))
 if(!found.length)return ''
 n+=found.length
 return panel('<h2>'+A(k,label(k))+' · '+found.length+'</h2>'+found.slice(0,16).map(([r,i])=>A(k+'/'+slug(i),e(r[0]),'line')).join(''))
 }
 main.insertAdjacentHTML('beforeend',matches('Skills',skills,r=>r[0]+r[1],i=>skills[i][0])+matches('Journey',quests,r=>r[0]+r[13])+sets.map((list,i)=>matches(books[i],list,r=>r[0])).join('')+guides.filter(g=>norm(g[1]+g[2]).includes(term)).map(g=>A(g[0],e(g[1+Number(de)]),'line')).join('')+(!n?wiki('Special:Search?search='+encodeURIComponent(sub),l('Search the RuneScape Wiki','Im Wiki suchen')):''))
}

async function quiz(token){
 const [pets,bosses,lands]=await Promise.all(['Pets','Bosses','Lands'].map(data))
 if(token!==serial)return
 const pool=[
 ['a skill','eine Fertigkeit',skills],['a boss','einen Boss',bosses],['a quest','eine Quest',quests],['a place','einen Ort',lands],['a skilling pet','ein Fertigkeitshaustier',pets.filter(r=>r[4]==='Skilling')],['a free quest','eine kostenlose Quest',quests.filter(r=>!r[6])],['a boss pet','ein Bosshaustier',pets.filter(r=>r[4]==='Boss')],['a Sixth Age quest','eine Quest des sechsten Zeitalters',quests.filter(r=>r[2]==='Sixth Age')]]
 const familiar=/^(attack|strength|magic|necromancy|mining|cooksassistant|dragonslayer|lumbridge|varrock|nex|kingblackdragon|araxxor|falador|therestlessghost|woodcutting|babynewton|archie|vitalis|theworldwakes|sliske.?sendgame)$/
 const obscure=/^(divination|runecrafting|dungeoneering|nudge|agoroth|themagister|corporealbeast|ragandboneman|fur.?nseek|whatsmineisyours|impcatcher|dojomojo|malcolm|herbert|bombi|bobblehead|osseous|ooglog|mosleharmless|thelightwithin|thetalesof.*|thedeathofchivalry|missingpresumeddeath|vorkath|yanille|newvarrock|rottenromance)$/
 const value=n=>familiar.test(norm(n))?20:obscure.test(norm(n))?100:60
 let at=0,total=0
 function round(){
 const q=pool[at],list=q?.[2]
 main.innerHTML=title()+panel('<div class="bar"><b>RS3 · '+Math.min(8,at+1)+' / 8</b><strong>'+total+' m</strong></div><div class="quiz"><b style="margin-left:'+total*.11+'%">⚔</b></div><div id="play">'+(!q?'<h2>'+total+' / 800</h2>'+btn('again',l('Play again','Erneut spielen')):'<h2>'+l('Name '+q[0],'Nenne '+q[1])+'.</h2><form class="tools" id="guess"><input autocomplete="off" required aria-label="Answer" placeholder="'+l('In-game name','Name im Spiel')+'"><button>'+l('Submit','Antworten')+'</button></form><small id="hint"></small>'+btn('pass',l('Pass','Passen')))+'</div>')+'<small>'+l('Untimed RS3 practice · estimated rarity · 20 / 60 / 100 points','RS3-Training ohne Zeitlimit · geschätzte Seltenheit · 20 / 60 / 100 Punkte')+'</small>'
 if(!q){$('[data-act=again]').onclick=()=>quiz(token);return}
 function score(a){
 const gain=a?value(a[0]):0;total+=gain
 $('.quiz b').style.setProperty('--dur',gain/30+'s');$('.quiz b').style.marginLeft=total*.11+'%'
 $('#play').textContent='…'
 setTimeout(()=>{if(serial!==token)return
 $('#play').innerHTML='<h2>'+e(a?.[0]||'—')+' · +'+gain+' m</h2>'+btn('next',l('Continue →','Weiter →'),'primary')+fold(l('Compare answers','Antworten vergleichen'),list.slice().sort((x,y)=>value(y[0])-value(x[0])).map(r=>e(r[0])+' +'+value(r[0])).join(' · '))
 $('[data-act=next]').onclick=()=>{at++;round()}
 },gain*1000/30)
 }
 $('#guess').onsubmit=ev=>{ev.preventDefault();const s=norm($('#guess input').value),a=list.find(x=>s&&(norm(x[0])===s||at===0&&norm(x[1])===s));if(a)score(a);else $('#hint').textContent=l('Try another name. ','Versuche einen anderen Namen. ')}
 $('[data-act=pass]').onclick=()=>score(null)
 }
 round()
}
async function render(){
 const token=++serial
 const [k,v='']=location.hash.slice(1).split('/')
 route=['Home','Search','Sources','News','Polls',...Object.values(groups).flat()].includes(k)?k:'Home'
 try{sub=decodeURIComponent(v)}catch{sub=''}
 $('#query').value=route==='Search'?sub:''
 header();landscape()
 main.innerHTML='<p>…</p>'
 try{
 if(books.includes(route))return await directory(route,token)
 if(route==='Search')return await search(token)
 if(route==='Krilliscape')return await quiz(token)
 if(route==='Character'){main.innerHTML=character();$('#sync').onsubmit=sync;return}
 if(route==='Powers')return await powers(token)
 if(route==='Planner'){main.innerHTML=planner();return}
 if(route==='Journey'){if(sub){walks=await data('questGuides');if(token!==serial)return}const content=journey();if(content)main.innerHTML=content;return}
 if(route==='Skills'){
 main.innerHTML=skillsPage()
 bookInit();calcInit();courses()
 if($('#unlockBox')){
 const key=sub,rows=(await data('unlocks'))[key]
 if(token!==serial)return
 const host=$('#unlockBox')
 host.innerHTML='<div class="tools"><input type="search" aria-label="Unlocks" placeholder="'+l('Search by name or level','Name oder Stufe')+'"><label><input type="checkbox"> '+l('Free only','Nur kostenlos')+'</label></div><div class="levels"></div><small>'+wiki(key+'/Level_up_table','RuneScape Wiki contributors')+' · CC BY-NC-SA 3.0</small>'
 host.oninput=()=>{
 const val=host.querySelector('input').value.trim(),free=host.querySelector('[type=checkbox]').checked
 host.querySelector('.levels').innerHTML=rows.filter(([v,m,t])=>(!free||!m)&&(!val||v===+val||norm(t).includes(norm(val)))).map(([v,m,t])=>'<div class="unlock"><b>'+v+'</b><div>'+linked(t)+'</div><small>'+(m?l('Members','Mitglieder'):l('Free','Frei'))+'</small></div>').join('')||empty()
 }
 host.oninput()
 }
 return
 }
 if(route==='Sources'){
 main.innerHTML=title()+panel('<p>Jagex · '+wiki('https://developer.runescape.com/platform/modules/adventurers-log/player-data.html','Player data')+' · '+wiki('https://rs.runescape.com/en/news','News')+' · '+wiki('https://chisel.weirdgloop.org/gazproj/gazbot/rs_dump.json','Weird Gloop market data')+'</p><p>Adapted text and data © RuneScape Wiki contributors · CC BY-NC-SA 3.0. See linked pages for revision histories. Game imagery © Jagex Ltd. Original site illustrations are fan art. <a href="rs3/tiles/sources.json">Category image credits</a> · <a href="rs3/shots.json">Skill images</a></p>'+['Abilities','Prayer','List_of_spells','List_of_quests?oldid=37345474','List_of_quests_by_timeline','Skills','Experience/Table','List_of_achievements','Pet','Bosses','Dungeons','Locations','Player_Power/Past_polls'].map(s=>wiki(s,s.replaceAll('_',' '))).join(' · '));return
 }
 main.innerHTML=route==='Home'?home():title()+(route==='Combat'?A('Powers',label('Powers')+' →','secondary'):'')+guideList(route)+(route==="Combat"?shot("Combat"):"");calcInit()
 }catch(err){console.error(err);if(token===serial)main.innerHTML=panel(l('Could not load this section.','Bereich konnte nicht geladen werden.')+' '+btn('refresh',l('Retry','Erneut versuchen')))}
}
const snow=()=>{const on=localStorage.getItem('scape.christmas')==='on';document.body.classList.toggle('winter',on);$('#snow').setAttribute('aria-pressed',String(on))}
 $('#snow').onclick=()=>{localStorage.setItem('scape.christmas',document.body.classList.contains('winter')?'off':'on');snow()};snow()
 $('#game').onchange=()=>{localStorage.setItem('scape.game','osrs');$('#game').selectedIndex=0;location.href='index.html#home'}
$('#lang').onclick=ev=>{if(!ev.target.dataset.code)return;de=ev.target.dataset.code==='de';localStorage.setItem('scape.language',de?'de':'en');render()}
$('#player').onclick=()=>location.hash='Character'
$('#search').onsubmit=ev=>{ev.preventDefault();location.hash='Search/'+encodeURIComponent($('#query').value.trim())}
document.addEventListener('click',ev=>{document.querySelectorAll('nav details[open]').forEach(d=>{if(!d.contains(ev.target)||ev.target.closest('a'))d.open=false})})
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')document.querySelectorAll('nav details').forEach(d=>d.open=false)})
main.addEventListener('error',ev=>{const el=ev.target
 if(el.tagName!=='IMG')return
 if(el.dataset.item){
  const r=vault[+el.dataset.item];delete el.dataset.item
  el.src='https://runescape.wiki/images/'+encodeURIComponent((r[3]||r[0]+'.png').replaceAll(' ','_'))
 }else if(el.closest('.inventory'))el.replaceWith(document.createTextNode('◆'))
 else el.hidden=true},true)
main.onchange=ev=>{
 const el=ev.target,{level:k,mark}=el.dataset
 if(k){if(!el.checkValidity()||!el.value){el.value=level(k);return}p.levels[k]=+el.value;delete p.xp[k];save();landscape()}
 if(mark){p.marks[mark]=el.checked;save()}
}
main.onclick=async ev=>{
 const b=ev.target.closest('button[data-act]')
 if(!b)return
 ev.preventDefault()
 const [a,id]=b.dataset.act.split(':')
 if(a==='refresh')return render()
 if(a==='local'){const input=$('#username');if(input.value&&!input.reportValidity())return;useName(input.value.trim());render()}
 if(a==='quest'){const t=quests[id][0];p.quests[norm(t)]=states[+b.dataset.act.split(':')[2]];save();landscape();b.parentNode.querySelectorAll('button').forEach((el,j)=>el.setAttribute('aria-pressed',j===state(quests[id])))}
 if(a==='price'){
 b.disabled=true
 try{
 const x=await api('price?id='+id);if(!Number.isFinite(x.price))throw Error()
 b.previousElementSibling.textContent='GE · '+fmt(x.price)+' GP · '+new Date(x.timestamp).toLocaleDateString()
 }catch{b.textContent=l('Live price unavailable · retry','Kein aktueller Preis · erneut versuchen')}
 finally{b.disabled=false}
 }
}
try{
 ;[skills,quests,guides,basic,media,people,actions,shots]=await Promise.all(['skills','quests','guides','basic','media','NPCs','powers','shots'].map(data))
 ;[lands,regions,training,vault,sprites,dungeonRows]=await Promise.all(['Lands','places','training','Items','sprites','Dungeons'].map(data))
 itemNames=vault.map(r=>r[0]);refs()
 chapters=basic.timeline.map(list=>list.map(n=>quests.find(q=>q[0]===n)).filter(Boolean))
 const missing=quests.filter(q=>!chapters.flat().includes(q))
 chapters[0].unshift(...missing)
 window.onhashchange=()=>{scrollTo(0,0);render()}
 await render()
}catch(err){console.error(err);main.innerHTML='<p>RuneScape 3 · '+l('Connection failed. Reload the page.','Verbindung fehlgeschlagen. Bitte neu laden.')+'</p>'}

async function powers(token){
 const list=await data('powers')
 if(token!==serial)return
 const tabs=[...new Set(list.map(r=>r[4]))]
 const selected=tabs.findIndex(k=>norm(k)===norm(sub))
 main.innerHTML=title()+'<p>'+l('Select an icon to inspect its requirements. Pin up to 14 actions in order for your own reference bar.','Wähle ein Symbol für die Voraussetzungen. Merke dir bis zu 14 Aktionen in deiner eigenen Leiste.')+'</p><div id="actionbar"></div>'+toolbar([l('All books','Alle Bücher'),...tabs])
 if(selected>=0)$('#status').value=selected+1
 const icon=i=>'<img alt="" loading="lazy" src="'+e(list[i][3])+'">'
 const tile=i=>'<button type="button" class="tile" data-id="'+i+'" title="'+e(list[i][0])+'" aria-label="'+e(list[i][0])+'">'+icon(i)+'<span>'+e(list[i][0])+'</span></button>'
 const bar=()=>{$('#actionbar').innerHTML='<div class="row">'+(p.bar||[]).map(tile).join('')+'</div>'}
 function show(i){
 const [n,slug,desc,,book,lv,m]=list[i]
 $('#inspect').innerHTML=panel(ability(list[i])+'<div class="row">'+btn('pin',(p.bar||[]).includes(i)?l('Remove','Entfernen'):l('Pin to bar','Anheften'))+'<small>'+(p.bar||[]).length+'/14</small></div>')
 const pin=$('[data-act=pin]')
 pin.disabled=p.bar?.length>=14&&!p.bar.includes(i)
 pin.onclick=()=>{p.bar??=[];p.bar=p.bar.includes(i)?p.bar.filter(n=>n!==i):[...p.bar,i];save();bar();show(i)}
 }
 bind(()=>{
 const s=norm($('#filter').value),v=+$('#status').value
 const matches=list.flatMap((r,i)=>(!v||tabs[v-1]===r[4])&&norm(r[0]).includes(s)?[i]:[])
 $('#list').innerHTML='<div id="inspect"></div><div class="tiles">'+matches.map(tile).join('')+'</div>'+(matches.length?'':empty())
 if(matches.length)show(matches[0])
 })
 bar()
 main.addEventListener('click',function handle(ev){
 if(token!==serial){main.removeEventListener('click',handle);return}
 const t=ev.target.closest('.tile')
 if(t){show(+t.dataset.id);$('#inspect').scrollIntoView({block:'nearest'})}
 })
}
