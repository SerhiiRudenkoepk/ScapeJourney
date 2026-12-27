const christmas26={page:'2026 Christmas event',title:'A Change of Claus',start:Date.UTC(2026,11,16),end:Date.UTC(2027,0,13),quote:'Preposterous! Anti-Santa feeling lonely? Never!',speaker:'Anti-Santa'}
const activeSeason=(e,now=Date.now())=>e&&now>=e.start&&now<e.end
let holiday=christmas26,checkedHoliday=0
function questVoice(title){
 const [speaker,line,picture]=questVoices[title]
 const source=title==='Recipe for Disaster'?title+"/Another Cook's Quest":title
 return '<figure class=questVoice>'+(picture?'<img src="'+picture+'" alt="" width=72 height=72>':(speaker==='Player'||speaker==='Narrator'?'':npcPortrait(speaker)))+'<div><blockquote>“'+esc(line)+'”</blockquote><figcaption><b>'+esc(speaker)+'</b> · '+atlasWiki('Transcript:'+source,'Transcript (spoilers)')+'</figcaption></div></figure>'
}
function eventPanel(detail=false){
 const e=holiday
 if(!activeSeason(e))return detail?panel('Seasonal quests','No current event is confirmed. '+atlasWiki('Holiday events','Event archive')+' · '+anchor('quests','Quest journey')):''
 const featured=e.page===christmas26.page
 const where=featured?'Meet Anti-Santa by the south gates of '+placeLink('Varrock Palace')+', just north of Varrock Square.':''
 const title=esc(e.title)
 const extra=featured?'<div class=eventLoot><b>Rewards</b>'+[[35092,'Pyjama top'],[35094,'Pyjama bottoms'],[35084,'Wrapping paper']].map(([i,n])=>anchor('items/'+i,n)).join('')+'</div>':''
 const quote=e.quote?'<blockquote>“'+esc(e.quote)+'” <cite>— '+esc(e.speaker)+'</cite></blockquote>':''
 const card='<section class=eventCard>'+(featured?'<img width=84 height=84 alt="Anti-Santa" src="faces/0.png">':'')+'<div><div class=eventMeta><b>Current event quest</b><time>Ends '+gameDate(e.end)+'</time></div><h2>'+(detail?title:anchor('quests/event',title+' →'))+'</h2>'+quote+(where&&!detail?'<p>'+where+'</p>':'')+extra+'</div></section>'
 if(!detail)return card
 return '<div class=questRoute>'+card+panel('Getting started',(featured?'<p>'+where+' Speak to him before opening any decoration boxes. After you interact with the first box, look for him near the north door of the general store.</p>'+mapView('Varrock Palace',[3210,3438],'Palace south gate'):'')+'<p>'+atlasWiki(e.page,'Event walkthrough & rewards')+(featured?' · '+atlasWiki('Transcript:'+e.page,'Dialogue (spoilers)'):'')+'</p><p>This limited-time event is separate from your quest cape progress.</p>'+anchor('quests','← Quest journey'))+'</div>'
}
function updateSeason(){
 const host=$('#holiday')
 if(!host)return
 const paint=()=>{host.innerHTML=eventPanel(host.hasAttribute('data-detail'))}
 paint()
 if(Date.now()-checkedHoliday<900000)return
 checkedHoliday=Date.now()
 fetch(apiUrl('/api/season')).then(r=>r.ok?r.json():null).then(e=>{
 if(!activeSeason(e)||e.page===holiday.page)return
 holiday=e
 const current=$('#holiday')
 if(current)current.innerHTML=eventPanel(current.hasAttribute('data-detail'))
 }).catch(()=>{})
}
