// Canonical names stay in English for links and saved quest progress.
const lr=(en,de)=>typeof isGerman!=='undefined'&&isGerman?de:en
const loreLangNote=()=>typeof isGerman!=='undefined'&&isGerman?'<p class=loreNotice>Die neuen ausführlichen Hintergrundtexte sind zurzeit auf Englisch verfügbar; Navigation und Queststatus bleiben auf Deutsch.</p>':''
const loreQuestLink=q=>{const z=byQuest.get(norm(q));return z?anchor('quests/'+z.id,esc(q)):atlasWiki(q)}
function loreRef(n){
 const z=byQuest.get(norm(n));if(z)return loreQuestLink(n)
 const land=atlasState.lands?.find(r=>r[0]===n)||Object.hasOwn(locations,n)&&[n]
 if(land)return anchor('lands/'+atlasId('lands',land),esc(n))
 const npc=atlasState.npcs?.find(r=>r[0]===n)
 if(npc)return anchor('npcs/'+atlasId('npcs',npc),esc(n))
 if(skills.some(([k])=>k===n))return anchor('skills/'+n,esc(n))
 return atlasWiki(n)
}
const loreSources=(names)=>'<div class=loreRefs>'+names.map(loreRef).join(' · ')+'</div>'
function npcHistory(row){return npcChronicles[row[0]]||{intro:[],chapters:{},source:[row[0]],links:{}}}
function loreCases(row){
 const data=npcHistory(row)
 return Object.entries(data.chapters).filter(([,paragraphs])=>paragraphs.length).map(([q,paragraphs])=>({q,paragraphs})).sort((a,b)=>(byQuest.get(norm(a.q))?.i??999)-(byQuest.get(norm(b.q))?.i??999))
}
// Link character, quest and location names within the biography itself. Keep
// aliases as they appear in the prose and never render links from sealed text.
function npcNarrative(text,data,name){
 const refs=Object.entries(data.links||{}).filter(([alias,target])=>alias.length>2&&target!==name)
 if(!refs.length)return spot(text)
 const canonical=new Map(refs.map(([alias,target])=>[alias.toLowerCase(),target]))
 const escaped=[...canonical.keys()].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))
 const re=new RegExp('(?<![\\p{L}\\p{N}])(?:'+escaped.join('|')+')(?![\\p{L}\\p{N}])','giu')
 let out='',i=0
 for(const m of text.matchAll(re)){
  const target=canonical.get(m[0].toLowerCase()),q=byQuest.get(norm(target)),npc=Object.hasOwn(npcChronicles,target),land=atlasState.lands?.find(r=>r[0]===target)
  out+=spot(text.slice(i,m.index))
  out+=npc?anchor('npcs/'+atlasId('npcs',[target]),esc(m[0])):land?anchor('lands/'+atlasId('lands',land),esc(m[0])):q?anchor('quests/'+q.id,esc(m[0])):atlasWiki(target,m[0])
  i=m.index+m[0].length
 }
 return out+spot(text.slice(i))
}
function npcChapter(row,record,index){
 const name=row[0],data=npcHistory(row),{q,paragraphs}=record,known=isKnown(q),z=byQuest.get(norm(q)),p=profile(),synced=p.quests?.[linked({name:q},p.quests||{})]===2
 const label=known?lr('Unlocked','Freigeschaltet'):lr('Locked','Gesperrt')
 const ready=known?paragraphs.filter(([,requires=[]])=>requires.every(isKnown)):[]
 const extra=known?paragraphs.filter(([,requires=[]])=>!requires.every(isKnown)):[]
 const missing=[...new Set(extra.flatMap(([,requires=[]])=>requires.filter(q=>!isKnown(q))))]
 const body=known?'<div class="loreChapterBody npcProse">'+ready.map(([text])=>'<p>'+npcNarrative(text,data,name)+'</p>').join('')+(missing.length?'<p class=loreNotice>🔒 '+lr('Further account requires','Weiterer Bericht erfordert')+': '+missing.map(loreQuestLink).join(' · ')+'</p>':'')+'</div>':'<p class=loreLockedText>'+lr('Complete this quest to uncover this part of the biography.','Schließe diese Quest ab, um diesen Teil der Biografie zu entdecken.')+'</p>'
 const control=z?anchor('quests/'+z.id,known?lr('Quest journal','Questtagebuch'):lr('Quest guide','Questanleitung'),'loreQuestAction'):!synced?'<button data-chapter="'+index+'">'+(known?lr('Undo local completion','Lokalen Abschluss rückgängig machen'):lr('Mark locally completed','Lokal als abgeschlossen markieren'))+'</button>':''
 return '<details class="loreChapter '+(known?'unsealed':'sealed')+'"><summary><span aria-hidden=true class=loreLock>'+(known?'✓':'🔒')+'</span><span class=loreChapterName>'+esc(q)+'</span><small>'+label+'</small></summary>'+body+(control?'<div class=loreChapterAction>'+control+'</div>':'')+'</details>'
}
function loreChapter(q,role,context,{location=false,name='',index=0}={}){
 const known=isKnown(q),z=byQuest.get(norm(q)),p=profile(),synced=p.quests?.[linked({name:q},p.quests||{})]===2
 const label=known?lr('Unlocked','Freigeschaltet'):lr('Locked','Gesperrt')
 const info=known?'<div class=loreChapterBody>'+(role?'<h4>'+lr(location?'What changed here':'Role in the story',location?'Was sich hier veränderte':'Rolle in der Geschichte')+'</h4><p>'+spot(role)+'</p>':'')+(context?'<h4>'+lr('The wider story','Die größere Geschichte')+'</h4><p>'+spot(context)+'</p>':'')+'<p class=loreSource>'+atlasWiki(q,lr('Quest source · spoilers','Questquelle · Spoiler'))+(name?' · '+atlasWiki(name,lr('Character or location reference','Charakter- oder Ortsreferenz')):'')+'</p></div>':'<p class=loreLockedText>'+lr('Complete this quest in your journey to reveal the story.','Schließe diese Quest in deiner Reise ab, um die Geschichte zu enthüllen.')+'</p>'
 const control=z?anchor('quests/'+z.id,known?lr('Open journal entry','Tagebucheintrag öffnen'):lr('Open quest guide','Questanleitung öffnen'),'loreQuestAction'):!location&&!synced?'<button data-chapter="'+index+'">'+(known?lr('Undo local completion','Lokalen Abschluss rückgängig machen'):lr('Mark locally completed','Lokal als abgeschlossen markieren'))+'</button>':''
 return '<details class="loreChapter '+(known?'unsealed':'sealed')+'"><summary><span aria-hidden=true class=loreLock>'+(known?'✓':'🔒')+'</span><span class=loreChapterName>'+esc(q)+'</span><small>'+label+'</small></summary>'+info+'<div class=loreChapterAction>'+control+'</div></details>'
}
function expandedNPC(row){
 const [name,race,loc,region]=row,data=npcHistory(row),records=loreCases(row),opened=records.filter(a=>isKnown(a.q)).length
 const nearby=atlasState.lands.filter(a=>loc&&a[0].length>2&&loc.toLowerCase().includes(a[0].toLowerCase())).sort((a,b)=>b[0].length-a[0].length)
 const where=nearby.slice(0,5).map(a=>atlasLink('lands',a)).join(' · ')
 const other=Object.keys(data.chapters).filter(q=>!records.some(r=>r.q===q))
 const history=records.length?'<section class="loreSection npcHistory"><header class=loreSectionHead><h3>'+lr('History','Geschichte')+'</h3><span>'+opened+' / '+records.length+' '+lr('unlocked','freigeschaltet')+'</span></header>'+records.map((record,i)=>npcChapter(row,record,i)).join('')+'</section>':''
 const [source,revision]=data.source
 const ref='https://oldschool.runescape.wiki/w/'+encodeURIComponent(source.replaceAll(' ','_'))+(revision?'?oldid='+revision:'')
 const bio=data.archived?'<p class=loreNotice>'+lr('Historical or event-only reference. No active character biography is recorded.','Historischer Eintrag oder Event-Referenz. Keine aktive Charakterbiografie.')+'</p>':data.intro.length?'<section class="loreSection npcProse"><h3>'+lr('Biography','Biografie')+'</h3>'+data.intro.map(text=>'<p>'+npcNarrative(text,data,name)+'</p>').join('')+(where?'<div class=loreRefs>'+where+'</div>':'')+'</section>':!records.length?'<p class=loreHelp>'+lr('No further biographical details are documented.','Keine weiteren biografischen Details dokumentiert.')+'</p>':''
 return '<div class=loreHeading><div><h2>'+npcPortrait(name)+esc(name)+'</h2><p class=atlasMeta>'+[race,loc,atlasReg(region)].filter(Boolean).map(esc).join(' · ')+'</p></div></div>'+loreLangNote()+bio+history+(other.length?'<section class=loreSection><h3>'+lr('Related quests','Verbundene Quests')+'</h3><div class=loreRefs>'+other.map(loreQuestLink).join(' · ')+'</div></section>':'')+'<p class=loreSource>'+lr('Adapted and edited from','Bearbeitet nach')+' '+outLink(ref,'OSRS Wiki contributors')+' · '+outLink('https://creativecommons.org/licenses/by-nc-sa/3.0/','CC BY-NC-SA 3.0')+' · '+lr('Source may contain spoilers.','Quelle kann Spoiler enthalten.')+'</p>'
}
function expandedLand(row){
 const [name,region,intro,travel]=row
 const data=worldLore.lands[name],regional=worldLore.regions[region]
 const npc=atlasState.npcs.filter(a=>a[2]?.toLowerCase().includes(name.toLowerCase())||name===region&&a[3]?.includes(region))
 const starts=Object.entries(atlasState.starts).filter(([q,t])=>t.toLowerCase().includes(name.toLowerCase()))
 const nearby=atlasState.lands.filter(a=>a[1]===region&&a!==row)
 // An explicit history takes precedence; otherwise, use the actual quests starting in this location.
 const entries=new Map(Object.entries(data?.[1]||{}))
 for(const [q] of starts)if(worldLore.quest[q]&&!entries.has(q))entries.set(q,'')
 const stories=[...entries].sort((a,b)=>(byQuest.get(norm(a[0]))?.i??999)-(byQuest.get(norm(b[0]))?.i??999))
 return '<h2>'+esc(name)+'</h2><p class=atlasMeta>'+esc(region)+'</p>'+loreLangNote()+mapView(name)+(expeditions[name]?'<h3>'+lr('Before entering','Vor dem Betreten')+'</h3><p>'+spot(expeditions[name])+'</p>':'')+(caverns[name]?anchor('dungeons','← '+lr('Dungeon directory','Verliesverzeichnis')):'')+'<section class=loreSection><h3>'+lr('History and identity','Geschichte und Identität')+'</h3><p>'+spot(data?.[0]||intro||lr('Explore the local connections below.','Erkunde die lokalen Zusammenhänge unten.'))+'</p>'+(regional&&regional!==data?.[0]?'<h4>'+lr('Regional context','Regionaler Hintergrund')+'</h4><p>'+spot(regional)+'</p>':'')+'</section>'+(stories.length?'<section class=loreSection><header class=loreSectionHead><h3>'+lr('History through your quests','Geschichte durch deine Quests')+'</h3><span>'+stories.filter(([q])=>isKnown(q)).length+' / '+stories.length+' '+lr('unlocked','freigeschaltet')+'</span></header>'+stories.map(([q,t])=>loreChapter(q,t,worldLore.quest[q],{name,location:true})).join('')+'</section>':'')+(data&&intro&&intro!==data[0]?'<details class=loreTravel><summary>'+lr('Practical location notes','Praktische Ortshinweise')+'</summary><p>'+spot(intro)+'</p></details>':'')+(travel?'<p>'+spot(travel)+'</p>':'')+atlasWiki(landWiki[name]||name,lr('Map & travel guide','Karten- und Reiseanleitung'))+
 atlasInfo(lr('Quest starts','Queststarts'),starts.map(([q,t])=>'<p>'+loreQuestLink(q)+' · '+spot(t)+'</p>').join(''))+
 atlasInfo(lr('Quest NPCs','Quest-NSCs')+' ('+npc.length+')',npc.map(a=>atlasLink('npcs',a)).join(' · '))+
 atlasInfo(lr('More in','Mehr in')+' '+esc(region),nearby.map(a=>atlasLink('lands',a)).join(' · '))
}
const officialSail='https://secure.runescape.com/m=news/sailing-is-out-today?oldschool=1',officialReef='https://secure.runescape.com/m=news/the-red-reef-is-out-today?oldschool=1',officialDive='https://secure.runescape.com/m=news/deep-sea-diving-expansion?oldschool=1',officialRoadmap='https://secure.runescape.com/m=news/thank-you-for-2026-and-merry-christmas?oldschool=1'
function loreFigure(file,caption,src){return '<figure class=loreFigure><a href="lore-media/'+file+'" target=_blank rel=noopener><img src="lore-media/'+file+'" loading=lazy alt="'+esc(caption)+'"></a><figcaption>'+esc(caption)+' · '+outLink(src,'Jagex / OSRS official')+'</figcaption></figure>'}
function sailingExtras(){
 const gear='<div class=loreRefs>'+anchor('items/7535','Diving apparatus')+' · '+anchor('items/7534','Fishbowl helmet')+' · '+anchor('items/32386','Medallion of the Deep')+' · '+loreQuestLink('Recipe for Disaster')+'</div>'
 return '<details class="volume loreMechanics"><summary>'+lr('Diving & underwater exploration','Tauchen & Unterwassererkundung')+'</summary><div class=loreMechanicBody><span class=loreLive>'+lr('Playable now','Jetzt spielbar')+'</span><h3>'+lr('Shallow diving and charting','Tauchen & Seekartierung')+'</h3><p>'+spot('Start by acquiring the fishbowl helmet and diving apparatus in the Pirate Pete portion of Recipe for Disaster. Alternatively, read the waterlogged journal, find all eight medallion fragments around the islands and combine them at 63 Sailing (not boostable) and 1 Crafting to make the Medallion of the Deep. Equip the required breathing equipment before speaking to a mermaid guide.')+'</p>'+gear+'<ol><li>'+spot('Open the Captain’s log and select a sea charting task involving a mermaid. The first requires 38 Sailing; later tasks have higher level requirements.')+'</li><li>'+spot('Approach the mermaid safely in your boat, wear your breathing gear and solve her riddle. The guide takes you below the surface to record depth information.')+'</li><li>'+spot('Return to the surface and check the charting task in the log. It is an exploration reward, not a repeatedly farmable training method.')+'</li></ol><h3>'+lr('Other underwater activities','Andere Unterwasseraktivitäten')+'</h3><p>'+spot('Complete Bone Voyage to visit Fossil Island. Take the rowboat from the north-east Mushroom Forest to the bank chest island, then use its dive option. Watch the oxygen meter: if it empties you return to the surface. The underwater Agility and Thieving activity involves gathering treasure and mermaid tears. After the May 2026 update, the Medallion of the Deep reduces oxygen drain here by 80%. Complete Troubled Tortugans and wear diving gear to access the two coral nurseries beneath the east coast of the Great Conch. Plant a coral frag in each nursery to grow potion ingredients; ordinary compost does not work on coral. The Red Reef includes an actual underwater repair task for the company’s coral dredgers; it requires Troubled Tortugans, 52 Sailing and 48 Smithing. A diving bell is used during that quest.')+'</p>'+loreSources(['Underwater','The Great Conch','The Red Reef','Mermaid guide','Sea charting','Medallion of the Deep'])+'<div class=loreGallery>'+loreFigure('red-reef-start.png','Elder Raley’s house on the Summer Shore · quest start',officialReef)+loreFigure('bosun.png','Bosun’s Bench and ship repair facility',officialReef)+'</div><section class=loreUpcoming><span class=loreFuture>'+lr('Announced · January 2027','Angekündigt · Januar 2027')+'</span><h3>Deep Sea Diving & Burial at Sea</h3><p>'+spot('The expansion is not yet available as of 27 December 2026. Jagex announced it for January 2027. The proposed quest continues the story of Pandemonium, with announced requirements of 42 Sailing, 38 Smithing, 32 Construction, Pandemonium and the Pirate Pete portion of Recipe for Disaster. It is planned to introduce deeper diving sites and specialised underwater gear. Do not treat preview mechanics as live until the release is confirmed.')+'</p>'+loreFigure('dive-preview.png','Development preview of a deep-sea site (placeholder assets; not live gameplay)',officialDive)+'<div class=loreRefs>'+outLink(officialDive,'Expansion design blog')+' · '+outLink(officialRoadmap,'December 2026 roadmap')+' · '+outLink('https://oldschool.runescape.com/polls/2026','Official poll archive')+'</div></section></div></details>'+
 '<details class="volume loreMechanics"><summary>'+lr('Ship facilities, equipment and upgrades','Schiffsausstattung & Ausrüstung')+'</summary><div class=loreMechanicBody><p>'+spot('Choose your vessel at a shipyard, check each facility hotspot and the resources required to build it. A salvaging hook, cannon, cargo hold and trawling facility serve different jobs; speed and safe passage depend on the appropriate sail, helm and hull. Some dangerous waters require specialised upgrades.')+'</p><p>'+spot('After The Red Reef, build Bosun’s Bench at 63 Sailing and 54 Construction using 6 camphor planks, 24 adamantite nails, 2 lead bars and its quest-unlocked schematic. The crew can then repair your vessel using repair kits from the hold. Cannon auto-retaliate is configurable in combat options; direct targeting is generally faster. Boat sail colours unlock at 41 Sailing and cost ten matching dyes each.')+'</p><div class=loreGallery>'+loreFigure('cannon-settings.png','Cannon auto-retaliate settings',officialReef)+loreFigure('sail-colours.png','Sail customisation interface',officialReef)+'</div><div class=loreRefs>'+outLink(officialSail,'Sailing launch guide')+' · '+outLink(officialReef,'May 2026 update')+'</div></div></details>'
}
function skillLorePanel(n){
 const data=worldLore.skills[n];if(!data)return ''
 const [blocks,refs]=data
 return '<details class="volume skillLore"><summary>'+lr('Skill explained · lore & mechanics','Fertigkeit erklärt · Lore & Mechaniken')+'</summary><div class=loreMechanicBody>'+loreLangNote()+blocks.map(([h,t])=>'<section class=loreSkillEntry><h3>'+esc(lr(h,h==='How the skill works'?'So funktioniert die Fertigkeit':h))+'</h3><p>'+spot(t)+'</p></section>').join('')+'<div class=loreRefs>'+refs.map(loreRef).join(' · ')+'</div>'+(n==='Farming'?'<section class=loreSkillEntry><h3>Coral farming</h3><p>'+spot('After Troubled Tortugans, access the Coral Nurseries below the eastern coast of the Great Conch using compatible diving equipment. Each of the two patches takes one coral frag; compost cannot be applied there. Harvest the coral for potion ingredients. See the Sailing guide for the underwater access requirements.')+'</p>'+loreQuestLink('Troubled Tortugans')+' · '+anchor('skills/Sailing','Sailing diving guide')+'</section>':'')+'</div></details>'+(n==='Sailing'?sailingExtras():'')
}
