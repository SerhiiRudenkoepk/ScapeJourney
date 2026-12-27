const arcs=[
['The first road','Help the castle cook, meet the neighbours and learn where to bank. Waterfall Quest offers a big early combat boost. Take food and leave valuables behind for the dangerous run.'],
['Forges and frontiers','Open the gnome routes and visit the dwarves. Save your ores for Doric, then let The Knight’s Sword do most of your early Smithing training.'],
['Over the Salve','Follow a plague investigation through Ardougne before heading east. Finish Priest in Peril to cross into Morytania and pack a silver sickle for the swamp.'],
['Hidden cities','Meet the cave goblins and look for a city hidden behind a shed door. Keep your dramen staff after Lost City. It will be useful long after this chapter.'],
['Beyond the harbour','Return to the Lumbridge cook between trips. His rescue missions span several chapters. Learn to sail, explore the desert and take the boat to Great Kourend.'],
['Fossils and favours','Build museum kudos for Fossil Island. Find a partner for Shield of Arrav and keep your upgraded ranged backpack from Animal Magnetism.'],
['Into the pass','Carry supplies for long underground trips. You’ll cross the mountains, aid the Myreque and finally board a ship for Crandor. Remember the anti-dragon shield.'],
['Trials of the north','Win a Fremennik name, sail between islands and return to Kourend. Keep teleport jewellery ready for the long chain of errands in One Small Favour.'],
['A hero’s name','From troll farms to pirate ships, this stretch rewards preparation. Arrange a partner for Heroes’ Quest and bank your greegree after Ape Atoll.'],
['The ancient paths','Prepare for the elven light puzzle, unlock Ancient Magicks and earn entry to the Legends’ Guild. Check the coming skill targets before spending XP lamps.'],
['The banquet and the moon','Finish the last rescue and fight the Culinaromancer without prayers. Then prepare for Perilous Moons and a new spellbook on Lunar Isle.'],
['The final trials','Plan one encounter at a time. Learn boss movement in entry mode at the Theatre, carry switches for the grandmaster fights and work through the remaining skill checks for your cape.']]
const fullRoute=itinerary.map(([name,levels,needs,partial],i)=>{
 const old=q.find(x=>norm(x.name)===norm(name)),[,diff,len,mem,qp,,xp]=questData.find(z=>z[0]===name)
 return {...old,name,description:questIntros[name],id:old?.id||'q-'+norm(name),i,levels,needs,partial,diff,len,mem,qp:+qp,xp,start:startingPoints[name]||old?.npc||'',area:old?.area||Object.keys(regionMap).find(k=>startingPoints[name]?.includes(k))||(i===0?'Tutorial Island':'Gielinor')}
})
const byQuest=new Map(fullRoute.map(x=>[norm(x.name),x]))
function journalState(x,a=profile()){
 if(a.edited?.[x.id])return progress[x.id]||0
 if(a.loreDone?.[norm(x.name)])return 2
 return progress[x.id]??a.quests?.[linked(x,a.quests||{})]??0
}
function snapshot(a=profile()){
 const state=new Map(fullRoute.map(x=>[x,journalState(x,a)])),done=x=>state.get(x)===2,finished=fullRoute.filter(done),qp=finished.reduce((t,x)=>t+x.qp,0)
 const active=fullRoute.filter(x=>state.get(x)===1)
 const next=active.find(x=>x.id===a.focus)||active[0]||fullRoute.find(x=>!done(x))
 return {state,done,qp,next,count:finished.length}
}
function changeQuest(x,v){
 progress[x.id]=v;save()
 const a=profile();a.edited={...a.edited,[x.id]:true};if(a.loreDone)delete a.loreDone[norm(x.name)]
 if(v===1)a.focus=x.id
 localStorage[profileKey()]=JSON.stringify(a);drawTrail()
}
let journalFilter='',journalAccess='',journalDiff=''
function journal(id,s){
 const {state,done,qp,next:overallNext,count}=snapshot(),all=id==='all',x=all?byQuest.get(location.hash.split('/')[2]):fullRoute.find(z=>z.id===id),page=$('#page')
 const link=z=>anchor('quests/'+z.id,esc(z.name))
 $('#stats').textContent=count+' / 192 complete · '+qp+' / 357 QP from finished quests'
 $('#title').textContent=x&&!s?x.name:all?'Quest directory':'Quest journey'
 const chapter=z=>Math.floor(z.i/16)
 document.title=$('#title').textContent+' · ScapeJourney'
 if(x&&!s){
 const a=profile(),i=chapter(x),n=fullRoute[x.i+1],before=fullRoute[x.i-1],path=encodeURIComponent(x.name.replaceAll(' ','_'))
 const lv=x.levels.map(([k,l])=>{
 k=k==='sailing'?'Sailing':k
 const value=k==='Quest'?qp:a.levels?.[norm(k)]?.level
 return (value>=+l?'✓ ':'')+(k==='Quest'?l+' QP':k==='Combat'?l+' combat':anchor('skills/'+k,l+' '+k))+(value!=null&&value<+l?' (have '+value+')':'')
 })
 page.innerHTML='<div class="portal read"><aside>'+panel('Chapter '+(i+1),anchor('quests/ch'+i,'← '+arcs[i][0])+'<p>'+arcs[i][1]+'</p>'+anchor('quests/all','A–Z directory'))+'</aside><div>'+panel((x.i+1)+'. '+esc(x.name),'<div class=labels>'+[x.diff,x.len,x.mem==='Yes'?'Members':'Free',x.qp+' QP',...(x.minutes?['~'+x.minutes+' min']:[])].join(' · ')+'</div>'+'<p class=questIntro>'+esc(x.description)+'</p>'+questVoice(x.name)+'<div class=choices>'+statusNames.slice(0,3).map((t,j)=>'<button data-status="'+j+'" aria-pressed="'+(state.get(x)===j)+'">'+t+'</button>').join('')+'</div>'+'<h3>Where to start</h3>'+spot(x.start||'See the quest walkthrough for the start point.')+(x.items?'<p><b>Bring</b> · '+esc(x.items)+'</p>':'')+'<h3>Level targets</h3>'+(lv.join(' · ')||'No listed level minimum.')+'<h3>Earlier quests</h3>'+(x.needs.map(t=>(done(byQuest.get(norm(t)))?'✓ ':'')+link(byQuest.get(norm(t)))).join(' · ')||'No earlier quests listed.')+'<p><small>Targets include earlier requirements. Some steps only require starting a quest. Check the walkthrough for boosts, partial completions and items.</small></p>'+(x.reward||x.xp!=='—'?'<h3>Rewards</h3>'+(x.reward?esc(x.reward):esc(x.xp)+' XP'):'')+'<hr>'+wiki(path+'/Quick_guide','Quick guide')+' · '+wiki(path,'Full walkthrough')+'<hr><div class=between>'+(before?'← '+link(before):'')+'<span>'+(n?link(n)+' →':'End of journey')+'</span></div>')+'</div></div>'
 page.querySelectorAll('[data-status]').forEach(b=>b.onclick=()=>{changeQuest(x,+b.dataset.status);render()})
 return
 }
 const select=(k,label,list,v)=>'<select aria-label="'+label+'" id="'+k+'">'+['',...list].map(z=>'<option value="'+z+'" '+(v===z?'selected':'')+'>'+(z||label)+'</option>').join('')+'</select>'
 const rows=fullRoute.filter(z=>(!journalFilter||(journalFilter==='Remaining'?!done(z):statusNames[state.get(z)]===journalFilter))&&(!journalAccess||(journalAccess==='Members')===(z.mem==='Yes'))&&(!journalDiff||z.diff===journalDiff)&&[z.name,z.start,z.reward,z.items,z.xp,z.levels,z.needs,z.partial].join(' ').toLowerCase().includes(s))
 const next=journalAccess?(rows.find(z=>state.get(z)===1)||rows.find(z=>!done(z))):overallNext
 const row=z=>(!all&&z.partial.length?'<div class=interlude>At the banquet · '+z.partial.map(t=>wiki('Recipe_for_Disaster/'+encodeURIComponent(t.replaceAll(' ','_')),esc(t))).join(' · ')+'</div>':'')+anchor('quests/'+z.id,'<span class=s'+state.get(z)+'>'+symbols[state.get(z)]+' '+(z.i+1)+'</span><span><b>'+esc(z.name)+'</b><small>'+z.diff+' · '+z.len+' · '+(z.mem==='Yes'?'Members':'Free')+' · '+statusNames[state.get(z)]+'</small></span><b>'+z.qp+' QP</b>','step'+(next===z?' currentStep':''))
 const headline=all?'All quests':'From Lumbridge to the quest cape'
 const nav='<div class=routeBar><h2>'+headline+'</h2>'+anchor(all?'quests':'quests/all',all?'View chapters':'A–Z directory')+'</div>'
 const lead='<div class=routeLead>'+(next?'<span>Next quest · '+link(next)+'</span>':count===192?'Journey complete!':'No next quest in this selection')+'<span>'+rows.length+' '+(rows.length===1?'quest':'quests')+'</span></div>'
 const controls='<div class=routeTools>'+select('jf','All progress',['Remaining',...statusNames.slice(0,3)],journalFilter)+select('ja','All accounts',['Free','Members'],journalAccess)+select('jd','All difficulties',[...new Set(fullRoute.map(z=>z.diff))],journalDiff)+'<button id=jreset>Reset</button></div>'
 const about=all?'':'<p class=routeHelp>Follow the '+wiki('Optimal_quest_guide','suggested route')+' or start any chapter. Recipe for Disaster points count here after the finale.</p>'
 page.innerHTML='<div class=questRoute><section class=routeIntro>'+nav+lead+controls+about+'</section>'+(rows.length?'':'<p>No quests match. Reset the filters or try another search.</p>')+(all?panel('A–Z',rows.sort((a,b)=>a.name.localeCompare(b.name)).map(row).join('')):arcs.map(([t,h],i)=>{
 const part=rows.filter(z=>chapter(z)===i),open=s||journalFilter||journalDiff||journalAccess||id==='ch'+i||(!id&&i===(next?chapter(next):0))
 return part.length?'<details class=volume id=chapter'+i+' '+(open?'open':'')+'><summary><small>Chapter '+(i+1)+'</small><b>'+t+'</b><span>'+part.filter(done).length+' / '+part.length+'</span></summary><p>'+h+'</p>'+part.map(row).join('')+'</details>':''
 }).join(''))+'</div>'
 $('#jf').onchange=e=>{journalFilter=e.target.value;render()};$('#ja').onchange=e=>{journalAccess=e.target.value;render()};$('#jd').onchange=e=>{journalDiff=e.target.value;render()};$('#jreset').onclick=()=>{journalFilter=journalAccess=journalDiff=$('#find').value='';render()}
}
const aliases={'Varrock Castle':'Varrock Palace','Farm east of the River Lum':'Lumbridge chicken farm','Rogues’ Den':"Rogues' Den",'Slayer Tower':'Slayer Tower','Draynor':'Draynor Village','Gnome Stronghold':'Tree Gnome Stronghold','Stronghold':'Tree Gnome Stronghold','Giants’ Foundry':"Giants' Foundry",'South-east Varrock mine':'Varrock south-east mine','Falador east bank':'Mining Guild','Piscatoris woodland':'Piscatoris Hunter area','Piscatoris falconry area':'Falconry','Southern Hosidius beach':'Sand Crabs','Hosidius coast':'Sand Crabs','Eastern beach of Feldip Hills':'Feldip Hunter area','Chickens east of Lumbridge':'Lumbridge chicken farm','East Lumbridge farms':'Lumbridge chicken farm','Arceuus dense essence mine':'Dense essence mine','South of Falador':'Falador farm','South-west Castle Wars':'Castle Wars','Wizards’ Tower':"Wizards' Tower",'Grand Tree':'Tree Gnome Stronghold'}
for(const n of Object.keys(locations))if(n.endsWith(' Rooftop Course'))aliases[n.replace(' Village Rooftop Course',' Village rooftops').replace('Draynor Village','Draynor').replace(' Rooftop Course',' rooftops')]=n
const sites=new Map([...Object.keys(locations).map(n=>[n,n]),...Object.entries(aliases)].map(([key,v])=>[key.toLowerCase().replaceAll('’',"'"),v]))
const spotRE=new RegExp("\\b(?:"+[...sites.keys()].sort((a,b)=>b.length-a.length).map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replaceAll("'", "['’]")).join('|')+")\\b",'ig')
const placeLink=(n,label=n)=>anchor('lands/'+atlasId('lands',[n]),esc(label),'spot')
function spot(t){
 if(typeof translateString==="function")t=translateString(t)
 let i=0,out=''
 for(const m of t.matchAll(spotRE)){
 const n=sites.get(m[0].toLowerCase().replaceAll('’',"'"))
 out+=esc(t.slice(i,m.index))+placeLink(n,m[0]);i=m.index+m[0].length
 }
 return out+esc(t.slice(i))
}
function mapView(n,point,caption){
 if(!locations[n])return ''
 const [x,y,plane=0]=point||locations[n],cx=(x-960+.5)*2,cy=(y-1216+.5)*2
 let tiles=''
 for(let a=Math.floor((cx-285)/256);a<=Math.floor((cx+285)/256);a++)for(let b=Math.floor((cy-118)/256);b<=Math.floor((cy+118)/256);b++){
 tiles+='<img alt="" width=256 height=256 style="left:calc(50% + '+(256*a-cx)+'px);top:calc(50% + '+(cy-256*(b+1))+'px)" src="'+apiUrl('/api/maps/'+plane+'/'+a+'/'+b+'.png')+'" onerror="if(!this.dataset.retry){this.dataset.retry=1;this.src=\'https://raw.githubusercontent.com/Explv/osrs_map_tiles/master/'+plane+'/7/'+a+'/'+b+'.png\'}else{this.hidden=true;this.parentElement.classList.add(\'missing\')}">'
 }
 return '<figure class=locator><a title="Open interactive map" target=_blank rel=noopener href="https://explv.github.io/?centreX='+x+'&centreY='+y+'&centreZ='+plane+'&zoom=7"><span class=mapcrop role=img aria-label="'+esc(n)+' area">'+tiles+'<i>×</i><em>Incomplete tiles · open full map ↗</em></span>Open map ↗ · '+x+', '+y+'</a><figcaption>'+(caption||approach[n]||'Area or approach')+' · Jagex via Explv. Newer areas may be missing.</figcaption></figure>'
}
function methodShelf(n){
 if(!workshop[n])return ''
 return panel(n==='Cooking'?'Recipe book':'Materials & methods','<input type=search id=recipeQuery aria-label="Search products or ingredients" placeholder="Find an item or ingredient…"><div class=choices><label><input id=recipeLevel type=checkbox> Within my level</label><small id=recipeCount></small></div><div id=recipeList></div><div class=between><button id=rPrev>← Back</button><button id=rNext>More →</button></div><small>Base levels only. Open an item for sources. Some methods require a quest, activity or special area.</small>')
}
function wireShelf(n){
 if(!workshop[n]||!$('#recipeQuery')?.addEventListener)return
 let page=0
 function paint(){
 const s=$('#recipeQuery').value.toLowerCase().trim(),rows=workshop[n].filter(a=>(!$('#recipeLevel').checked||a[0]<=+$('#readLevel').value)&&a.join(' ').toLowerCase().includes(s))
 $('#recipeCount').textContent=rows.length?(page*6+1)+'–'+Math.min(rows.length,page*6+6)+' of '+rows.length:'No matching recipes'
 $('#rPrev').disabled=!page;$('#rNext').disabled=page*6+6>=rows.length
 $('#recipeList').innerHTML=rows.slice(page*6,page*6+6).map(([lv,name,id,mats,tool,where,qty,label])=>'<div class=methodRecipe>'+atlasImage(id)+'<div><b>Lv '+lv+' · '+anchor('items/'+id,esc(name))+'</b>'+(qty&&qty!=='1'?' × '+esc(qty):'')+'<div>'+mats.map(([m,c,k])=>(c?esc(c)+' × ':'')+(k?anchor('items/'+k,esc(m)):esc(m))).join(' + ')+'</div><small>'+[tool,where,label].filter(Boolean).map(spot).join(' · ')+(id===3144?' · '+questGate('Tai Bwo Wannai Trio')+' · Speak to Tinsay and cook thoroughly.':'')+'</small></div></div>').join('')
 }
 for(const i of ['#recipeQuery','#recipeLevel','#readLevel'])$(i).addEventListener('input',()=>{page=0;paint()})
 $('#rPrev').onclick=()=>{page--;paint()};$('#rNext').onclick=()=>{page++;paint()};paint()
}
