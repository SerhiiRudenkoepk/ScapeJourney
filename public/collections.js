const petFamilies=['Bosses & raids','Skilling','Activities','Other companions']
const featTiers=['Easy','Medium','Hard','Elite','Master','Grandmaster']
const groups18={pets:{query:'',category:'',tier:'',area:'',page:0},achievements:{query:'',category:'',tier:'',area:'',page:0}}
const petName=z=>z[1]==='Fishbowl (pet)'?'Pet fish':z[1]==='Gull (pet)'?'Gull':z[1]
const petPath=z=>'pets/'+norm(petName(z))
const featName=z=>z[3]||z[1]+' · '+featTiers[z[2]]+' '+z[0].split('-')[2]
const featKind=z=>z[3]?'Combat Achievements':'Achievement Diaries'
const careTags=z=>({73:'kitten growth food cat care',75:'hell kitten growth',82:'puppy growth breeds'}[z[0]]||'')
Object.assign(germanLabels,{'Pets':'Haustiere','Achievements':'Erfolge','Meet companions, discover their sources and learn how to care for them.':'Finde Begleiter und erfahre, wie du sie bekommst und pflegst.','Explore regional diary tasks and combat challenges.':'Entdecke regionale Aufgaben und Kampfherausforderungen.','Achievement Diaries':'Aufgabenlisten','Combat Achievements':'Kampferfolge','All groups':'Alle Gruppen','All tiers':'Alle Stufen','All regions & encounters':'Alle Regionen und Gegner','Bosses & raids':'Bosse & Raids','Skilling':'Fertigkeiten','Activities':'Aktivitäten','Other companions':'Weitere Begleiter','How to obtain':'So bekommst du das Haustier','Care and growth':'Pflege und Wachstum','How to complete':'So gelingt es','Quest guides':'Abenteuerführer','Requirements':'Voraussetzungen','In the game':'Im Spiel','Related guides':'Passende Ratgeber','Search pets, activities or quests':'Haustiere, Aktivitäten oder Abenteuer suchen','Search tasks, bosses or quests':'Aufgaben, Bosse oder Abenteuer suchen','No matches. Try clearing the filters.':'Keine Treffer. Setze die Filter zurück.','Back to pets':'Zurück zu den Haustieren','Back to achievements':'Zurück zu den Erfolgen','Previous':'Zurück','Next':'Weiter','Pet guide':'Haustier-Ratgeber','Task guide':'Aufgabenhilfe','Other forms and abilities':'Andere Formen und Fähigkeiten','Chance':'Chance','Source':'Quelle','View original':'Original anzeigen','No extra requirements.':'Keine weiteren Voraussetzungen.','Recovery':'Wiederbeschaffung','Pet care':'Tierpflege','What to do':'Aufgabe','In-game preview':'Vorschau im Spiel'})
function collectionIndex(){
 return [['pets','Pets','followers kitten puppy companions'],['achievements','Achievements','diary combat tasks'],...companions.map(z=>[petPath(z),esc(petName(z)),z[3]+' '+careTags(z)]),...feats.map(z=>['achievements/'+z[0],esc(z[3]||z[4]),z[1]+' '+featTiers[z[2]]+' '+z[4]])]
}
function bookLinks(names){
 return [...new Set(names)].filter(Boolean).map(n=>{
 if(n.includes('#'))return wiki(encodeURIComponent(n.split('#')[0])+'#Drop_rate',isGerman?'Chancen je Methode':'Rates by method')
 const raid=raids.findIndex(r=>r[0]===n)
 const pet=companions.find(z=>z[1]===n)
 if(byQuest.has(norm(n)))return anchor('quests/all/'+norm(n),esc(n))
 if(raid>=0)return anchor('raids/'+raid,esc(n))
 if(skills.some(x=>x[0]===n))return anchor('skills/'+n,esc(n))
 if(pet&&location.hash!=='#'+petPath(pet))return anchor(petPath(pet),esc(petName(pet)))
 if(bookPlaces.includes(n))return atlasLink('lands',[n])
 if(bookNPCs.includes(n))return atlasLink('npcs',[n])
 if(itemWords[n.toLowerCase()])return anchor('items/'+itemWords[n.toLowerCase()],esc(n))
 return atlasWiki(n)
 }).join(' · ')
}
function collectionPage(k,id,s){
 const pet=k==='pets',root=$('#page'),f=groups18[k],rows=pet?companions:feats
 const entry=rows.find(z=>pet?petPath(z)==='pets/'+id:z[0]===id)
 if(entry&&!s){
 const title=pet?petName(entry):featName(entry)
 document.title=title+' · ScapeJourney'
 root.innerHTML='<div class="collection detail18">'+anchor(k,'← <span>'+(pet?'Back to pets':'Back to achievements')+'</span>','bookBack')+(pet?showPet(entry):showFeat(entry))+'</div>'
 root.querySelectorAll('img[data-fallback]').forEach(img=>img.onerror=()=>{img.closest('figure').hidden=true})
 return
 }
 const families=pet?petFamilies:['Achievement Diaries','Combat Achievements']
 const select=(key,caption,opts)=>'<select id="book'+key+'" aria-label="'+esc(translateString(caption))+'"><option value="">'+caption+'</option>'+opts.map(t=>'<option value="'+esc(t)+'" '+(f[key]===t?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select>'
 const more=()=>select('tier','All tiers',featTiers.slice(0,f.category===families[0]?4:6))+select('area','All regions & encounters',[...new Set(rows.filter(z=>!f.category||featKind(z)===f.category).map(z=>z[1]))].sort())
 const hint=pet?'Search pets, activities or quests':'Search tasks, bosses or quests'
 root.innerHTML='<div class=collection><div class="bookTools box"><input type=search id=bookQuery aria-label="'+esc(translateString(hint))+'" placeholder="'+hint+'" value="'+esc(f.query)+'">'+select('category','All groups',families)+(pet?'':'<div id=bookMore>'+more()+'</div>')+'<button id=bookReset>Reset</button><small id=bookCount aria-live=polite></small></div><div id=bookList></div><div id=bookPages></div></div>'
 const refresh=()=>{
 const terms=(s+' '+f.query).trim().toLowerCase().split(/\s+/)
 const set=rows.filter(z=>{
 if(f.category&&f.category!==(pet?petFamilies[z[2]]:featKind(z)))return false
 if(!pet&&(f.tier&&featTiers[z[2]]!==f.tier||f.area&&z[1]!==f.area))return false
 const text=(pet?[petName(z),careTags(z),z[3],z[6],...z[8]]:[z[1],z[3],z[4],...z[5],...z[7],featTiers[z[2]],z[9]]).flatMap(t=>isGerman&&t?[t,translateString(t)]:[t]).join(' ').toLowerCase()
 return terms.every(t=>text.includes(t))
 })
 const limit=pet?24:25,pages=Math.ceil(set.length/limit)
 f.page=Math.min(f.page,Math.max(0,pages-1))
 $('#bookCount').textContent=set.length+(isGerman?' Treffer':' results')+(pages>1?' · '+(isGerman?'Seite ':'Page ')+(f.page+1)+' / '+pages:'')
 $('#bookList').className=pet?'petShelf':'featList box'
 $('#bookList').innerHTML=set.slice(f.page*limit,(f.page+1)*limit).map(z=>pet?
 anchor(petPath(z),'<span class=petCoin><img src="pets/'+z[0]+'.png" alt=""></span><span><b data-original>'+esc(petName(z))+'</b><small>'+esc(z[3])+'</small></span>','petTile'):
 anchor('achievements/'+z[0],'<span class="rank18 r'+z[2]+'">'+featTiers[z[2]]+'</span><span>'+(z[3]?'<b data-original>'+esc(z[3])+'</b> · ':'')+'<small>'+esc(z[1])+'</small><span class=taskLine>'+esc(z[4])+'</span></span><i aria-hidden=true>›</i>','featRow')).join('')||'<p>No matches. Try clearing the filters.</p>'
 $('#bookPages').innerHTML=pages>1?'<button '+(!f.page?'disabled':'')+'>Previous</button><span>'+(f.page+1)+' / '+pages+'</span><button '+(f.page+1>=pages?'disabled':'')+'>Next</button>':''
 $('#bookPages').querySelectorAll('button').forEach((el,i)=>el.onclick=()=>{f.page+=i?1:-1;refresh();root.scrollIntoView()})
 }
 $('#bookQuery').oninput=e=>{f.query=e.target.value;f.page=0;refresh()}
 root.querySelector('.bookTools').onchange=e=>{
 if(!e.target.matches('select'))return
 const key=e.target.id.slice(4);f[key]=e.target.value;f.page=0
 if(!pet&&key==='category'){f.tier=f.area='';$('#bookMore').innerHTML=more()}
 refresh()
 }
 $('#bookReset').onclick=()=>{Object.assign(f,{query:'',category:'',tier:'',area:'',page:0});$('#find').value='';if(id)location.hash=k;else render()}
 refresh()
}
function bookSection(h,v){return v?'<h3>'+esc(h)+'</h3>'+v:''}
function showPet(z){
 const [i,n,g,source,rate,intro,how,more,quests,links,attrs,media]=z
 const sources=links.filter(t=>!['Minigames','Raids','Distractions and Diversions','Quest points',...quests].includes(t))
 if(i===73||i===75)sources.push('Kitten','Wily cat','Hell-Rat Behemoth',i===73?'Hellcat':'Cat')
 if(i===82)sources.push('Puppy')
 if(i===66)sources.push('Western Provinces Diary')
 const recovery=isGerman?'Einmalige Haustiere kannst du bei Probita in Ost-Ardougne kostenlos zurückholen. Dort findest du sie auch, wenn dein Inventar voll war und du schon einen Begleiter hattest.':'Probita in East Ardougne returns one-off pets for free. Check with her if your inventory was full and you already had a follower when you earned the pet.'
 const visual='<aside><figure><a href="pets/'+i+'.webp" target=_blank rel=noopener><img src="pets/'+i+'.webp" alt="'+esc(petName(z))+'"></a><figcaption>In-game preview</figcaption></figure>'+media.map(file=>'<figure><a target=_blank rel=noopener href="https://oldschool.runescape.wiki/w/File:'+encodeURIComponent(file.replaceAll(' ','_'))+'"><img data-fallback loading=lazy src="'+apiUrl('/api/portrait/pet-'+i)+'" alt="'+esc(file)+'"></a><figcaption>View original</figcaption></figure>').join('')+'</aside>'
 return panel('<img class=petHead src="pets/'+i+'.png" alt=""> <span data-original>'+esc(petName(z))+'</span>','<div class=petDetail>'+visual+'<article><b>'+petFamilies[g]+'</b><p>'+esc(intro)+'</p>'+bookSection('How to obtain','<p>'+esc(how)+'</p>')+(rate?'<div class=bookOdds><b>Chance</b> '+esc(rate)+'</div>':'')+bookSection('Quest guides',bookLinks(quests))+bookSection('Related guides',bookLinks(sources))+bookSection(i>=72?'Care and growth':'Other forms and abilities',(attrs?'<small>'+esc(attrs)+'</small>':'')+more.map((t,j)=>'<p class="'+(j===2?'danger18':'')+'">'+esc(t)+'</p>').join(''))+(g<3?bookSection('Recovery','<p>'+recovery+'</p>'):'')+'<hr>'+atlasWiki(n,'Pet guide')+' · '+atlasWiki('Pet','OSRS Wiki')+'</article></div>')
}
const combatHints={
'Kill Count':'Check your kill count in the Combat Achievements interface. Use the named encounter and mode, and make sure you receive kill credit.',
'Mechanical':'Set up the required mechanic before dealing the finishing blow. Use the task failure messages to check the timing.',
'Stamina':'Pack supplies for the entire sequence. For a single-trip task, avoid leaving or resetting the encounter between kills.',
'Speed':'Set up your gear and supplies before the timer starts. Check the in-game completion time against the target, including the required team size.',
'Restriction':'Check equipment, spellbook and attack styles before entering. Turn off auto-retaliate so an unintended hit does not break the restriction.',
'Perfection':'Enable failure notifications before you start. Practise avoiding the named damage sources and check whether the condition applies to the whole team.'}
function showFeat(z){
 const [id,area,tier,name,desc,needs,notes,quests,page,kind]=z
 const reqs=needs.filter(t=>t&&t!=='None')
 const guides=skills.map(x=>x[0]).filter(n=>new RegExp('\\b'+n+'\\b','i').test(needs.join(' ')+' '+desc))
 const info=name?[area.split(':')[0],...guides]:[...z[10],...guides]
 const hint=name&&!isGerman?combatHints[kind]:''
 const help=(notes?'<p>'+esc(notes)+'</p>':'')+(hint&&notes.length<100?'<p>'+hint+'</p>':'')
 const body='<div class=featInfo><span class="rank18 r'+tier+'">'+featTiers[tier]+'</span> '+esc(area)+(name?' · '+kind+' · '+(tier+1)+' '+(isGerman?'Pkt.':'pt'):'')+'</div><p class=objective18>'+esc(desc)+'</p>'+bookSection('How to complete',help)+(!name?bookSection('Requirements',reqs.length?'<ul>'+reqs.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'<p>No extra requirements.</p>'):'')+bookSection('Quest guides',bookLinks(quests))+bookSection('Related guides',bookLinks(info))+'<hr>'+atlasWiki(page,'Task guide')+' · '+atlasWiki(name?'Combat Achievements':'Achievement Diary','OSRS Wiki')
 return panel(esc(featName(z)),body)
}
