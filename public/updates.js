function handbookNav(k){
 function menu(title,entries){
 const active=entries.some(([path])=>path.split('/')[0]===k)
 return '<details class="navdrop"><summary class="'+(active?'active':'')+'">'+title+'</summary><div>'+entries.map(([path,t])=>anchor(path,t,location.hash==='#'+path?'active':'')).join('')+'</div></details>'
 }
 const tab=key=>anchor(key,cats[key][0],k===key?'active':'')
 return tab('home')+menu('Play',[['krilliscape','Krilliscape'],['skills','Skill guides'],['achievements','Achievements'],['quests','Quest journey'],['quests/all','Quest directory'],['skills/Magic','Spellbooks'],['skills/Prayer','Prayers']])+menu('Guides',['novice','combat','dungeons','raids','travel','money'].map(key=>[key,cats[key][0]]))+menu('World',[['lands','Lands'],['npcs','NPCs'],['items','Items'],['pets','Pets']])+tab('news')+tab('polls')
}
function wireNav(){
 const nav=$('#tabs')
 function closeOthers(target){nav.querySelectorAll('details[open]').forEach(el=>{if(!el.contains(target))el.open=false})}
 document.addEventListener('click',e=>closeOthers(e.target))
 document.addEventListener('focusin',e=>closeOthers(e.target))
 nav.onkeydown=e=>{if(e.key==='Escape'){const menu=e.target.closest('details');if(menu){menu.open=false;menu.querySelector('summary').focus()}}}
}
const officialNews='https://secure.runescape.com/m=news/archive?oldschool=1', officialPolls='https://oldschool.runescape.com/polls/'
const outLink=(url,label)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>'
const gameDate=ms=>new Date(ms).toLocaleDateString(document.documentElement.lang==='de'?'de-DE':'en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
const tally=x=>Number(x).toLocaleString('en-US')
async function readFeed(path){
 const key='osrs-feed:'+path
 let saved
 try{saved=JSON.parse(localStorage.getItem(key))}catch{}
 try{
 const res=await fetch(apiUrl('/api/feed/'+path),{signal:AbortSignal.timeout(21000)})
 if(!res.ok)throw Error()
 const data=await res.json()
 if(data.snapshot&&saved&&saved.time>Date.UTC(2026,11,26))return {...saved,offline:true}
 if(!data.snapshot){data.time=Date.now();try{localStorage.setItem(key,JSON.stringify(data))}catch{}}
 return data
 }catch{return saved?{...saved,offline:true}:null}
}
function notice(data){
 if(data.snapshot)return 'Saved on 26 Dec 2026 · Live source unavailable'
 if(data.offline)return 'Saved on '+gameDate(data.time)+' · Live source unavailable'
 return 'Jagex · Checked '+new Date(data.time).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})
}
function breakdown(data){
 const p=data.items
 return '<small>'+notice(data)+'</small><p>'+(p.votes!=null?'<b>'+tally(p.votes)+' total votes</b> · ':'')+p.questions.length+' questions'+(p.closed&&p.questions.some(q=>q.options.length)&&!p.questions.some(q=>q.options.some(o=>o.count!=null))?' · Option totals unavailable':'')+(p.blog?' · '+outLink(p.blog,'Poll blog'):'')+'</p>'+
 p.questions.map((q,i)=>'<div class="pollQ"><strong>'+(i+1)+'. '+esc(q.title)+'</strong>'+q.options.map(o=>'<div class="pollAnswer"><span>'+esc(o.name)+'</span><b>'+(o.pct!=null?o.pct+'% ':'')+(o.count!=null?'('+tally(o.count)+')':'')+'</b></div>'+(o.pct!=null?'<progress max="100" value="'+Number(o.pct)+'"></progress>':'')).join('')+(q.answers!=null?'<small>'+tally(q.answers)+' answered'+(q.skipped!=null?' · '+tally(q.skipped)+' skipped':'')+'</small>':'')+'</div>').join('')
}
let feedTimer
function updates(k){
 const polls=k==='polls',now=new Date(),current=now.getUTCFullYear()
 const years=Array.from({length:current-2012},(_,i)=>current-i)
 const months=years.flatMap(y=>Array.from({length:12},(_,i)=>[y,12-i])).filter(([y,m])=>y<current||m<=now.getUTCMonth()+1)
 const options=polls?years.map(y=>[y,y]):months.map(([y,m])=>[y+'/'+m,new Date(Date.UTC(y,m-1)).toLocaleDateString(document.documentElement.lang==='de'?'de-DE':'en-GB',{year:'numeric',month:'long',timeZone:'UTC'})])
 $('#trail').hidden=true
 $('#find').placeholder=polls?'Search polls in this year…':'Search these headlines…'
 $('#page').innerHTML='<section class="updates"><div class="feedtools"><select id="period" aria-label="Archive period"><option value="">Latest '+(polls?'polls':'news')+'</option>'+options.map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')+'</select><select id="kind" aria-label="Category"><option value="">All categories</option></select><button id="refreshFeed">Refresh</button><span id="sourceLink"></span></div><div id="feedNote" role="status"></div><div id="results"></div></section>'
 const period=$('#period'),kind=$('#kind'),note=$('#feedNote'),results=$('#results'),refresh=$('#refreshFeed')
 let seq=0,rows=[]
 function display(){
 const term=$('#find').value.trim().toLowerCase()
 const hits=rows.filter(z=>(!kind.value||kind.value===z.type)&&(z.title+' '+z.type).toLowerCase().includes(term))
 results.innerHTML=hits.map(z=>{
 const state=Date.now()<z.date?'Upcoming':Date.now()<z.end?'Open':'Closed'
 const meta='<div class="feedMeta"><strong>'+esc(z.type)+'</strong> '+gameDate(z.date)+(polls?' – '+gameDate(z.end)+' <b class="'+(state==='Open'?'s2':'')+'">'+state+'</b>':'')+'</div>'
 if(!polls)return '<section class="feedrow">'+meta+'<h3>'+outLink(z.url,z.title)+'</h3></section>'
 return '<section class="feedrow">'+meta+'<h3>'+esc(z.title)+'</h3><div class="pollLink">'+outLink(z.url,'Official poll')+'</div><details data-poll="'+esc(z.path)+'"><summary>'+(state==='Closed'?'Questions & results':'View questions')+'</summary><div></div></details></section>'
 }).join('')||'<p>No matching entries. Try a different category or date.</p>'
 results.querySelectorAll('details').forEach(el=>el.ontoggle=async()=>{
 if(!el.open||el.dataset.loaded)return
 const body=el.querySelector('div')
 el.dataset.loaded='1';body.textContent='Loading questions…'
 const data=await readFeed('polls/'+el.dataset.poll)
 if(data?.items?.questions?.length)body.innerHTML=breakdown(data)
 else{delete el.dataset.loaded;body.innerHTML='Details unavailable here. '+outLink(officialPolls+el.dataset.poll,'Check Jagex for questions and results')}
 })
 }
 async function loadRows(automatic=false){
 const token=++seq,periodKey=period.value
 const url=polls?officialPolls+(periodKey||'latest'):officialNews+(periodKey?'&year='+periodKey.replace('/','&month='):'')
 $('#sourceLink').innerHTML=outLink(url,'Official archive')
 refresh.disabled=true
 note.textContent='Checking Jagex…'
 if(!automatic){rows=[];results.textContent=''}
 const data=await readFeed(k+(periodKey?'/'+periodKey:''))
 if(!results.isConnected||token!==seq)return
 refresh.disabled=false
 if(!data){note.textContent='Could not load this period. Check the official archive or try again.';return}
 note.textContent=notice(data)+' · '+data.items.length+(polls?' polls':' articles')
 if(automatic&&JSON.stringify(data.items)===JSON.stringify(rows))return
 rows=data.items
 const prev=kind.value,types=[...new Set(rows.map(z=>z.type))]
 kind.innerHTML='<option value="">All categories</option>'+types.map(t=>'<option>'+esc(t)+'</option>').join('')
 if(types.includes(prev))kind.value=prev
 display()
 }
 $('#find').oninput=kind.onchange=display
 refresh.onclick=period.onchange=()=>loadRows()
 feedTimer=setInterval(()=>{if(!document.hidden&&!period.value&&results.isConnected)loadRows(true)},900000)
 loadRows()
}
