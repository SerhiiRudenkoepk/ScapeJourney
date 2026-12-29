v=1
const cats={home:['Home',5,'Your guide to Gielinor'],krilliscape:['Krilliscape',10,'The rarer your answer, the farther you run.'],quests:['Quests',15,'Follow 192 quests across twelve chapters.'],skills:['Skills',8,'Choose a skill for training spots, milestones and tips.'],novice:['Novice guide',1,'From Tutorial Island to your first big goal.'],combat:['Combat & gear',14,'Learn PvM mechanics, gear switches and PvP survival.'],dungeons:['Dungeons',6,'Find entrances, hazards and underground routes.'],raids:['Raids',13,'Learn each encounter from the first room to the final boss.'],travel:['Travel',11,'Find your way on foot, by spell or through a fairy ring.'],money:['Money making',2,'Earn your first coins and check what a trip is worth.'],news:['News',9,'Game updates, developer blogs and community news from Jagex.'],polls:['Polls',6,'Explore voting dates, questions and published results.'],lands:['Lands',4,'Explore regions, towns, landmarks and local quests.'],npcs:['NPCs',3,'Meet quest characters and reveal their stories as you play.'],pets:['Pets','pets','Meet companions, discover their sources and learn how to care for them.'],achievements:['Achievements','achievements','Explore regional diary tasks and combat challenges.'],items:['Items',12,'Find equipment, ingredients, sources and Grand Exchange prices.']}
const anchor=(path,label,cl='')=>'<a class="'+cl+'" href="#'+path+'">'+label+'</a>',wiki=(s,t)=>'<a target="_blank" rel=noopener href="https://oldschool.runescape.wiki/w/'+s+'">'+t+' ↗</a>',panel=(t,h)=>'<section class=box><h2>'+t+'</h2><div>'+h+'</div></section>',nameOf=path=>path.startsWith('quests/')?lookup(path.split('/')[1]).name:path.split('/')[1]||cats[path][0]
function calculator(min=1){return panel('XP calculator','<div class=calc><label>Current level<input id=from type=number min='+min+' max=98 value='+min+'></label><label>Target level<input id=to type=number min=2 max=99 value=40></label></div><output id=result></output><small>From the start of your current level.</small>')}
function calculate(){function xp(l){let s=0;for(let i=1;i<l;i++)s+=Math.floor(i+300*2**(i/7));return Math.floor(s/4)}
let f=$('#from'),t=$('#to');$('#result').textContent=f.value&&t.value&&f.validity.valid&&t.validity.valid&&+t.value>+f.value?(xp(+t.value)-xp(+f.value)).toLocaleString('en-US')+' XP to go':'Choose a higher target up to 99.'}
function home(){
const {next,count:done,qp,state}=snapshot()
return '<div id=holiday></div><div class=portal><div><h2 class=ribbon>Browse the handbook</h2><div class=directory>'+Object.entries(cats).slice(1).map(([k,[t,p,d]])=>anchor(k,(typeof p==='string'?'<div class="art collectionThumb '+p+'" aria-hidden="true"></div>':img({pic:p}))+'<span><strong>'+t+'</strong>'+d+'</span>','topic')).join('')+'</div><h2 class=ribbon>Popular starting points</h2><div class=quick>'+[['quests/all','All 192 quests','xmarks'],['skills/Magic','Spellbooks','imp'],['skills/Prayer','Prayer book','restless'],['novice/5','Set up RuneLite','runes'],['quests/knight','Get 12,725 Smithing XP','knight'],['travel/1','Unlock city teleports','misthalin'],['skills/Fishing','Catch your own food','cook'],['combat/2','Prepare for Dragon Slayer I','dragon'],['money/0','Sell or tan cowhides','sheep']].map(([k,t,i])=>anchor(k,icon(lookup(i))+t)).join('')+'</div></div><aside>'+panel('Your journey','<b>'+done+' of 192 quests</b> · '+qp+' QP<progress max=192 value='+done+'></progress>'+(next?'<small>'+(state.get(next)===1?'CONTINUE QUEST':'SUGGESTED NEXT')+'</small>'+anchor('quests/'+next.id,esc(next.name),'resume')+spot(next.start):'Journey complete!')+'<hr>'+anchor('quests','Open quest journal →'))+calculator()+panel('Wiki tools',wiki('World_map','World map')+' · '+wiki('Money_making_guide','Profit tables')+' · '+wiki('Optimal_quest_guide','Optimal quest guide'))+'</aside></div>'}
const illustration=(p)=>'<div class=crop>'+img({pic:p})+'</div>'
function directory(){return '<div class=skillgrid>'+['Combat','Gathering','Production','Movement'].map(g=>panel(g,skills.filter(x=>x[1].startsWith(g)).map(([n,b])=>anchor('skills/'+n,'<span class=skillName>'+glyph(n)+n+'</span><small>'+(b.endsWith('*')?'Members':'Free')+'</small>','skill')).join(''))).join('')+'</div>'}
function reading(k,i){let list=books[k],[t,w,a,b,c,...more]=list[i],next=list[i+1]
return (k==='combat'?battleLinks():'')+'<div class="portal read"><aside>'+panel(cats[k][0],list.map(([n],j)=>anchor(k+'/'+j,(j+1)+'. '+n,'skill '+(i===j?'chosen':''))).join(''))+'</aside><div>'+panel(t,'<div class=mini>'+img({pic:i===5?4:cats[k][1]})+'</div>'+[a,b,c].map(s=>'<p>'+(k==='combat'?spot(s):s)+'</p>').join('')+(k==='combat'?combatSources(i):k==='novice'&&i===5?pluginGuide():'')+'<h3>Related guides</h3>'+more.map(path=>anchor(path,nameOf(path))).join(' · ')+'<hr>'+wiki(w,'OSRS Wiki')+(k==='novice'&&i===5?' · <a href="https://support.runescape.com/hc/en-gb/articles/33992401505937-Using-RuneLite-via-the-Jagex-Launcher" target=_blank rel=noopener>Jagex setup ↗</a> · <a href="https://github.com/runelite/runelite/wiki/Information-about-the-Plugin-Hub" target=_blank rel=noopener>Plugin Hub ↗</a>':'')+'<hr>'+(next?anchor(k+'/'+(i+1),'Next · '+next[0]+' →'):anchor('home','Back to the handbook')))+'</div></div>'}
const indexEntries=[['krilliscape','Krilliscape','quiz trivia lore game minigame minispiel rätsel krilion krillion'],...collectionIndex(),...encounterIndex,['lands','Lands','world places map location'],['npcs','NPCs','world quest characters lore'],['items','Items','world prices grand exchange'],['news','News','Jagex game updates dev blogs patch notes'],['polls','Polls','game poll results votes'],...Object.entries(abilities).flatMap(([n,list])=>list.map(z=>['skills/'+n+'/'+norm(z.name),z.name,n+' '+(z.runes||'')])),...questData.filter(z=>!q.some(x=>norm(x.name)===norm(z[0]))).map(z=>['quests/all/'+norm(z[0]),esc(z[0]),z.slice(1).join(' ')]),...q.map(x=>['quests/'+x.id,x.name,[x.area,x.reward,x.items,x.npc,req(x)].join(' ')]),...skills.map(s=>['skills/'+s[0],s[0],s.slice(0,3).join(' ')+' '+JSON.stringify(routes[s[0]])]),...Object.entries(books).flatMap(([k,r])=>r.map((a,i)=>[k+'/'+i,a[0],a.join(' ')]))]
function search(s){let r=indexEntries.filter(a=>translateString(a[1]).toLowerCase().includes(s)||a.slice(1).join(' ').toLowerCase().includes(s)).sort((a,b)=>Number(b[1].toLowerCase().includes(s))-Number(a[1].toLowerCase().includes(s)))
return panel(r.length+' results',r.map(([path,t])=>anchor(path,t+'<small>'+cats[path.split('/')[0]][0]+'</small>','skill')).join('')||'Try “RuneLite”, “iron” or “Lumbridge”.')}
function render(){
if(location.hash==='#relic')history.replaceState(null,'','#krilliscape')
if(feedTimer)clearInterval(feedTimer)
let [k,id]=location.hash.slice(1).split('/');if(!Object.hasOwn(cats,k))k='home'
$('#find').oninput=render;drawTrail();document.body.classList.add("scenic");$("#trail").hidden=false
let [title,p,d]=cats[k],x=skills.find(s=>s[0]===id),s=$('#find').value.trim().toLowerCase()
if(k==="skills"&&x)document.querySelector('.skillbook a[href="#skills/'+x[0]+'"]')?.setAttribute("aria-current","page")
paintBanner(k,x?.[0]);$('#tabs').innerHTML=handbookNav(k)
$('#user').textContent=(user||'Character')+' ▾';$('#find').placeholder=k==='quests'?'Search quests, rewards, items or NPCs…':'Search skills, guides, quests or items…'
$('#title').textContent=k==='home'?d:k==='quests'?'Quest journey':k==='skills'&&x?x[0]+' training':title
document.title=$('#title').textContent+' · ScapeJourney'
$('#crumb').textContent='OLD SCHOOL RUNESCAPE   /   '+(k==='quests'?'FREE & MEMBERS':k==='skills'&&x?x[1].endsWith('*')?'MEMBERS':'FREE & MEMBERS':'PLAYER HANDBOOK')
$('#stats').textContent=k==='home'?'192 quests   ·   24 skills   ·   Free & members’ guides':k==='skills'&&x?x[2]:d
$('#filters').innerHTML=''
if(typeof Krilliscape!=='undefined'){
 Krilliscape.clearTick()
 if(k!=='krilliscape')Krilliscape.unmount()
 if(k==='krilliscape'){$('#trail').hidden=true;if(!s)return Krilliscape.show()}
}
if(k==='pets'||k==='achievements')return collectionPage(k,id,s)
if(atlasKinds.includes(k))return atlas(k,id)
if(k==='news'||k==='polls')return updates(k)
if(k==='quests'&&id==='event'&&!s){
 $('#title').textContent='Seasonal quests';document.title='Seasonal quests · ScapeJourney'
 $('#stats').textContent='Limited-time adventures'
 $('#page').innerHTML='<div id=holiday data-detail></div>';return updateSeason()
}
if(k==='quests')return journal(id,s)
if(k==='dungeons'||k==='raids')return encounters(k,id,s)
$('#page').innerHTML=s?search(s):k==='home'?home():k==='skills'?x?training(x):directory():reading(k,books[k][+id]?+id:0)
if(k==='home')updateSeason()
if($('#methods')){setupGuide(x[0]);wireShelf(x[0])}
if($('#from')){calculate();$('#from').oninput=$('#to').oninput=calculate}
}
function route(){pop.close();$('#find').value='';filter='All';order='Journey';let [k,id]=location.hash.slice(1).split('/');resetAtlasSearch(k);if(k==='quests'&&lookup(id)){sel=id;focusQuest(id)}render();scrollTo(0,0);if(k==='skills'&&location.hash.split('/')[2]){if(location.hash.endsWith('/methods'))$('#recipeQuery')?.closest('section')?.scrollIntoView();else document.querySelector('.unlock')?.scrollIntoView()}if(k==='quests'&&id?.startsWith('ch'))document.getElementById('chapter'+Number(id.slice(2)))?.scrollIntoView()
if(innerWidth<=780&&id&&!location.hash.split('/')[2]&&k!=='skills'&&!id.startsWith('ch'))$('#page').scrollIntoView();}
window.onhashchange=route;setInterval(updateSeason,900000);wireNav();atlasIcons();$('#find').oninput=render;$('#find').onkeydown=e=>{if(e.key==='Escape'){$('#find').value='';render()}}
document.addEventListener('click',e=>{let a=e.target.closest('a');if(a&&a.hash===location.hash&&a.hash)route()});route()
startLocale()
