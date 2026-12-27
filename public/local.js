// Canonical English values remain the keys for routes, selections, game data and saves.
let deBook={},isGerman=false
const skillDE=Object.fromEntries(skills.map(([k])=>[k,germanUI[k]||k]))
function deHash(t){
 let h=2166136261
 for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619)
 return h>>>0
}
const germanLabels={...germanUI,'Outside GE':'Außerhalb der Markthalle','Tradeable outside the GE':'Außerhalb der Markthalle handelbar','Very Long':'Sehr lang','Very Short':'Sehr kurz','Short to Medium':'Kurz bis mittel','Grand Exchange':'Grand Exchange','PvP · Wilderness exits':'PvP · Flucht aus der Wildnis','Gameplay · Jagex / OSRS Wiki ↗':'Spielszene · Jagex / OSRS Wiki ↗','Saved on 26 Dec 2026 · Live source unavailable':'Stand vom 26. Dez. 2026 · Live-Daten nicht verfügbar','No recent trade':'Kein aktueller Handel','Results':'Ergebnisse','No next quest in this selection':'Keine weitere Quest in dieser Auswahl','No quests match. Reset the filters or try another search.':'Keine passenden Quests. Setze die Filter zurück oder ändere deine Suche.','← All NPCs':'← Alle NPCs','← All Items':'← Alle Gegenstände','← All Lands':'← Alle Orte','Getting started':'Erste Schritte','From':'Von','Free only':'Nur kostenlos','You’ve just arrived on Tutorial Island. Meet the locals and try the skills that will keep you alive on the mainland.':'Du bist gerade auf Tutorial Island angekommen. Lerne die Bewohner kennen und probiere die Fertigkeiten aus, die dir auf dem Festland das Leben retten.','The Duke’s birthday is here, and his cook has a cake to bake and an alarmingly empty pantry.':'Der Herzog hat Geburtstag. Sein Koch soll einen Kuchen backen, doch die Vorratskammer ist erschreckend leer.','Pilot a boat, chart sea features and carry cargo. Trim the sails during gusts for speed and XP. Trials reward accurate steering while salvage is a calmer alternative.':'Steuere ein Boot, kartiere das Meer und liefere Fracht aus. Trimme bei Böen die Segel für mehr Tempo und EP. In Prüfungen zählt Präzision. Ruhiger geht es bei der Bergung von Wracks zu.','A boat, repair kits and the spyglass from Pandemonium. Check facility requirements at a shipwright before setting sail.':'Ein Boot, Repair kits und das Spyglass aus Pandemonium. Prüfe vor dem Ablegen die Voraussetzungen beim Schiffbauer.','Fit a bronze salvaging hook at a suitable facility hotspot. Stop beside an active small wreck, collect salvage and sort it at a salvaging station.':'Montiere einen Bronze salvaging hook an einem geeigneten Bauplatz. Halte neben einem aktiven kleinen Wrack, birg die Ladung und sortiere sie an einer Bergungsstation.','Plan the exit before entering. Ordinary teleports generally work through level 20 Wilderness. A charged amulet of glory can work through 30. Tele Block can prevent both. Mark a singles route away from multi-combat and carry a one-click teleport you have tested.':'Plane deinen Rückzug vor dem Betreten der Wilderness. Normale Teleporte funktionieren meist bis Wildnisstufe 20, ein aufgeladenes Amulett des Ruhms bis Stufe 30. Tele Block kann beides verhindern. Markiere einen Weg durch Einzelkampfzonen und teste vorab einen Teleport, den du mit einem Klick auslösen kannst.'}
function translateString(s){
 if(!isGerman||!s)return s
 if(Object.hasOwn(germanLabels,s))return germanLabels[s]
 if(s.startsWith('· Up next · '))return '· Als Nächstes · '+s.slice(12)
 if(s.startsWith('· In progress · '))return '· In Arbeit · '+s.slice(16)
 if(s.startsWith('1 point every '))return s.replace('1 point every ','1 Punkt alle ').replace('per minute','pro Minute')
 if(s.endsWith(' base XP'))return s.replace(' base XP',' Basis-EP')
 if(s.startsWith('Buy limit '))return 'Kauflimit '+s.slice(10)
 if(s.startsWith('More in '))return 'Mehr in '+s.slice(8)
 if(s.startsWith('Quest NPCs ('))return 'Questfiguren '+s.slice(11)
 if(s.startsWith('Base stock '))return 'Grundbestand '+s.slice(11)
 if(s.startsWith('Qty '))return 'Menge '+s.slice(4)
 if(s.startsWith('Next at '))return 'Ab Stufe '+s.slice(8)
 if(s.startsWith('Show ')&&s.endsWith(' more'))return s.slice(5,-5)+' weitere anzeigen'
 if(s.endsWith(' XP from quests'))return translateString(s.slice(0,-15))+' · Quest-EP'
 if(s.startsWith('· '))return '· '+translateString(s.slice(2))
 if(s.endsWith(' unlocked'))return s.slice(0,-9)+' freigeschaltet'
 if(s.match(/^\d+ (spells?|prayers?|quest rewards|quests|entries|dungeons|sections)$/))return s.split(' ')[0]+' '+({spell:'Zauber',spells:'Zauber',prayer:'Gebet',prayers:'Gebete','quest rewards':'Questbelohnungen',quests:'Quests',entries:'Einträge',dungeons:'Verliese',sections:'Abschnitte'})[s.slice(s.indexOf(' ')+1)]
 if(byQuest.has(norm(s))||!/[A-Za-z]/.test(s))return s
 let m
 if((m=s.match(/^(.+?) (training|guide|on the OSRS Wiki ↗)$/))&&skillDE[m[1]])return skillDE[m[1]]+({'training':' trainieren','guide':' · Anleitung','on the OSRS Wiki ↗':' im OSRS Wiki ↗'})[m[2]]
 if(s.startsWith('Beginner tutorial · '))return 'Einstieg · '+(skillDE[s.split(' · ')[1]]||s.split(' · ')[1])
 if(s.startsWith('↑ Tutorial · '))return '↑ Anleitung · '+translateString(s.slice(13))
 if((m=s.match(/^Practical tips · (\d+) lessons/)))return 'Praxistipps · '+m[1]+' Hinweise'
 if((m=s.match(/^([\d.,]+) results · Page (\d+) of (\d+)/)))return m[1].replace(',','.')+' Treffer · Seite '+m[2]+' von '+m[3]
 if((m=s.match(/^(\d+) \/ 192 complete · (\d+) \/ 357 QP from finished quests/)))return m[1]+' / 192 abgeschlossen · '+m[2]+' / 357 Questpunkte'
 if((m=s.match(/^(\d+) of (\d+) quests/)))return m[1]+' von '+m[2]+' Quests'
 if((m=s.match(/^(\d+)\. (.+)$/)))return m[1]+'. '+translateString(m[2])
 if((m=s.match(/^(Next · |← )(.+?)( →)?$/)))return (m[1]==='← '?'← ':'Weiter · ')+translateString(m[2])+(m[3]||'')
 if((m=s.match(/^Appears in (\d+) stor/)))return 'Kommt in '+m[1]+(m[1]==='1'?' Quest':' Quests')+' vor. Wähle unten eine Quest aus, um mehr zu erfahren.'
 if(s.startsWith('Ends '))return 'Endet am '+s.slice(5).replace(/^(\d+) /,'$1. ')
 if(s.startsWith('Independent OSRS'))return 'Unabhängiges OSRS-Fanhandbuch · 192 Quests · 12 Kapitel · Fortschritt lokal gespeichert · Zeitangaben sind Schätzungen.'
 if(s.startsWith('Guide data adapted'))return 'Daten aus dem OSRS Wiki · Karten von Explv · Dialoge, Porträts, Spielszenen und Symbole © Jagex / OSRS Wiki über'
 if(s.startsWith('Adapted from the'))return 'Basierend auf dem'
 if(s.includes(' · ')&&!s.startsWith('“'))return s.split(' · ').map(x=>translateString(x.trim())).join(' · ')
 if((m=s.match(/^(\d+) (.+)$/))&&skillDE[m[2]])return m[1]+' '+skillDE[m[2]]
 if((m=s.match(/^([\d,]+) XP to go/)))return 'Noch '+m[1].replaceAll(',','.')+' EP'
 if((m=s.match(/^Chapter (\d+)$/)))return 'Kapitel '+m[1]
 const simple=s.replace(/^Jagex · Checked /,'Jagex · Geprüft um ').replace(/^Checked /,'Geprüft um ').replace(/^Total /,'Gesamt ').replace(/^Buy /,'Kauf ').replace(/^Sell /,'Verkauf ').replace(/^Lv /,'Stufe ').replace(/^Synced /,'Geladen ').replace(/^No level synced/,'Keine Stufe geladen').replace(/^(\d+) (polls|quests|articles|results|questions|sections|dungeons|total votes)$/i,(_,n,w)=>n+' '+({polls:'Umfragen',quests:'Quests',articles:'Artikel',results:'Treffer',questions:'Fragen',sections:'Abschnitte',dungeons:'Verliese','total votes':'Stimmen'}[w.toLowerCase()])).replace(/ unlocked$/,' freigeschaltet').replace(/^· Free$/,'· Kostenlos').replace(/^· Members$/,'· Mitglieder').replace(/^Buy limit /,'Kauflimit ').replace('Live source unavailable','Live-Daten nicht verfügbar')
 if(simple!==s)return simple
 return deBook[deHash(s)]||s
}
// Match the longest item name first. No changes inside existing links, controls or dialogue.
const wordGroups=new Map()
for(const phrase of Object.keys(itemWords)){
 const lead=phrase.split(/[^a-z0-9äöüß]/)[0]
 if(!lead)continue
 if(!wordGroups.has(lead))wordGroups.set(lead,[])
 wordGroups.get(lead).push(phrase)
}
for(const words of wordGroups.values())words.sort((a,b)=>b.length-a.length)
function addItemLinks(node){
 const s=node.data,lower=s.toLowerCase().replaceAll('’',"'")
 let last=0,frag
 for(const m of lower.matchAll(/[a-z0-9äöüß]+/g)){
  if(m.index<last)continue
  const phrase=wordGroups.get(m[0])?.find(p=>lower.startsWith(p,m.index)&&!/[a-z0-9äöüß]/.test(lower[m.index+p.length]||''))
  if(!phrase)continue
  if(phrase==='saw'&&/(he|she|you|they|i|we) $/.test(lower.slice(0,m.index)))continue
  if(phrase==='logs'&&lower.slice(m.index).startsWith('logs out'))continue
  const id=itemWords[phrase]
  if(location.hash==='#items/'+id)continue
  frag??=document.createDocumentFragment()
  const a=document.createElement('a')
  a.href='#items/'+id;a.className='inlineItem';a.textContent=s.slice(m.index,m.index+phrase.length)
  frag.append(s.slice(last,m.index),a);last=m.index+phrase.length
 }
 if(frag){frag.append(s.slice(last));node.replaceWith(frag)}
}
const originalText=new WeakMap()
function decorate(root){
 if(!root.isConnected)return
 const nodes=[]
 if(root.nodeType===1){
  for(const entry of [root,...root.querySelectorAll('input[placeholder]')])if(entry.matches('input[placeholder]'))entry.placeholder=translateString(entry.placeholder)
 }
 if(root.nodeType===3)nodes.push(root)
 else{
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  while(w.nextNode())nodes.push(w.currentNode)
 }
 for(const node of nodes){
  const el=node.parentElement
  if(!el||!node.data.trim()||el.closest('script,style,svg,.brand,.languageNote,[data-original],#language,#user,.portrait,.inlineItem,.trailhead>b,blockquote,.questVoice b,.feedrow h3,.pollQ,.worldDetail h2,#atlasGrid b,.starterKit,.detailTitle h3,.questRoute a b,a[href^="#items/"]:not(#atlasGrid a),a[href^="#lands/"]:not(#atlasGrid a),a[href^="#npcs/"]:not(#atlasGrid a),.where b'))continue
  if(el.tagName==='OPTION'&&!el.hasAttribute('value'))el.value=el.textContent
  const old=originalText.get(node)
  const raw=old?.result===node.data?old.raw:node.data
  const text=raw.trim()
  const compact={'Hitpoints':'Lebens-P.','Runecraft':'Runenfert.','Farming':'Landwirt.','Herblore':'Pflanzenk.','Defence':'Verteid.','Agility':'Gewandt.','Woodcut.':'Holzfäll.','Construction':'Baukunst'}
  const result=raw.replace(text,()=>isGerman&&el.closest('.skillbook')&&Object.hasOwn(compact,text)?compact[text]:translateString(text))
  originalText.set(node,{raw,result})
  if(node.data!==result)node.data=result
  if(el.closest('#page,.unlock,dialog')&&!el.closest('a,button,label,option,summary,h1,h2,h3,h4,.feedrow,figcaption,.atlasMeta,.worldTabs,.choices,#atlasGrid,.directory,.routeBar,.labels,.pricePair,.routeHelp,.locator,.routeTools'))addItemLinks(node)
 }
}
function decoratePage(){
 decorate(document.body)
 for(const el of document.querySelectorAll('input[placeholder]'))el.placeholder=translateString(el.placeholder)
 document.title=$('#title').textContent+' · ScapeJourney'
}
const changes=new MutationObserver(records=>{
 changes.disconnect()
 try{
  for(const rec of records){
   if(rec.type==='attributes'){const el=rec.target;el.placeholder=translateString(el.placeholder)}
   else if(rec.type==='characterData')decorate(rec.target)
   else for(const n of rec.addedNodes)decorate(n)
  }
  if(isGerman)document.title=$('#title').textContent+' · ScapeJourney'
 }finally{watchText()}
})
function watchText(){changes.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder']})}
async function setLanguage(lang,initial=false){
 const buttons=document.querySelectorAll('#language button')
 if(lang==='de'&&!Object.keys(deBook).length){
  buttons.forEach(b=>b.disabled=true)
  try{const r=await fetch('de.json');if(!r.ok)throw Error();deBook=await r.json()}
  catch{alert('Deutsch konnte nicht geladen werden. Bitte erneut versuchen.');return}
  finally{buttons.forEach(b=>b.disabled=false)}
 }
 const scroll=window.scrollY
 const opened=[...document.querySelectorAll('#page details')].map(e=>e.open)
 const inputs=[...document.querySelectorAll('#page input[id],#page select[id]')].map(e=>[e.id,e.value,e.checked])
 changes.disconnect()
 isGerman=lang==='de';document.documentElement.lang=lang
 localStorage.setItem('scape.language',lang)
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)))
 if(!initial||isGerman){
  render()
  if(initial&&location.hash.startsWith('#quests/ch'))document.getElementById('chapter'+Number(location.hash.slice(10)))?.scrollIntoView()
  if(!initial){
   for(const [id,value,checked] of inputs){
    const el=document.getElementById(id)
    if(el&&(el.value!==value||el.checked!==checked)){el.value=value;el.checked=checked;el.dispatchEvent(new Event(el.matches('select,[type=checkbox]')?'change':'input'))}
   }
   document.querySelectorAll('#page details').forEach((e,i)=>{if(i<opened.length)e.open=opened[i]})
   window.scrollTo(0,scroll)
  }
 }
 decoratePage();watchText()
}
function startLocale(){
 document.querySelectorAll('main>footer').forEach(el=>el.insertAdjacentHTML('beforeend','<div class="languageNote" lang="de">Deutsche Ausgabe · Teile der Texte wurden automatisch übersetzt. Namen im Spiel, Originalzitate und aktuelle Meldungen von Jagex bleiben auf Englisch.</div>'))
 document.querySelectorAll('#language button').forEach(b=>b.onclick=()=>{if(b.dataset.lang!==document.documentElement.lang)setLanguage(b.dataset.lang)})
 setLanguage(localStorage.getItem('scape.language')==='de'?'de':'en',true)
}
