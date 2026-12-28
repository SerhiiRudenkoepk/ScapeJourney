async function rs3api(u){
 const mode=u.pathname.split('/').pop(),id=u.searchParams.get('id'),name=u.searchParams.get('name')?.trim()
 const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':mode==='player'?'private, no-store':'public, max-age=300'}})
 try{
 if(mode==='player'&&/^[a-z0-9 _-]{1,12}$/i.test(name||'')){
  const slug=encodeURIComponent(name.replaceAll('_',' '))
  const res=await get('https://secure.runescape.com/m=adventurers-log/api/v1/playerData/'+slug+'?includeQuests=true&includeSkills=true')
  if(res.data?.skills||res.data?.quests)return json(res.data)
  const his=await get('https://secure.runescape.com/m=hiscore/index_lite.json?player='+slug)
  if(Array.isArray(his.data?.skills))return json({skills:Object.fromEntries(his.data.skills.filter(s=>s.id>0&&s.level>0).map(s=>[s.name.toLowerCase(),{level:s.level,fine_xp:s.xp*10}]))})
  return json({error:'Unavailable'},404)
 }
 if(mode==='price'&&/^\d{1,7}$/.test(id||'')){
  const res=await get('https://api.weirdgloop.org/exchange/history/rs/latest?id='+id)
  const p=res.data?.[id]
  if(Number.isFinite(p?.price))return json(p)
  return json({},503)
 }
 if(mode==='article'&&name&&name.length<160&&!/[\/\\:?#]/.test(name)){
  const r=await fetch('https://runescape.wiki/w/'+encodeURIComponent(name.replaceAll(' ','_')),{headers:{'User-Agent':'ScapeJourney RS3 guide (supportscapejourney@gmail.com)'},cf:{cacheTtl:86400},signal:AbortSignal.timeout(8500)})
  if(!r.ok)return json({},503)
  const sections=(await r.text()).split('mw-parser-output').pop().split('<h2')[0]
  const paragraphs=Array.from(sections.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi),m=>m[1].replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&#(?:39|x27);/g,"'").replace(/&quot;/g,'"').replace(/\[\d+\]/g,'').replace(/\s+/g,' ').trim()).filter(t=>t.length>=30&&t.length<850).slice(0,3)
  return json({paragraphs})
 }
 if(mode==='news'){
  const r=await fetch('https://secure.runescape.com/m=news/latest_news.rss',{cf:{cacheTtl:900},signal:AbortSignal.timeout(8000)})
  if(!r.ok)throw Error()
  const xml=new TextDecoder('iso-8859-1').decode(await r.arrayBuffer())
  const rows=xml.split('<item>').slice(1).map(s=>{
   const tag=t=>(s.split('<'+t+'>')[1]||'').split('</'+t+'>')[0].trim().replace(/<!\[CDATA\[|\]\]>/g,'').replaceAll('&amp;','&').replaceAll('&#39;',"'")
   return [tag('title'),tag('link'),tag('description'),'',tag('pubDate').slice(0,16),'']
  }).filter(a=>/^https:\/\/([\w-]+\.)*runescape\.com\//.test(a[1]))
  return json(rows)
 }
 return json({},400)
 }catch{return json({},503)}
}

async function get(url){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000)
 try{
 const r=await fetch(url,{headers:{Accept:'application/json','User-Agent':'ScapeJourney/1.0 (OSRS fan handbook)'},signal:controller.signal,redirect:'manual',cf:{cacheTtlByStatus:{'200-299':120,'400-599':0},cacheEverything:true}})
 if(!r.ok)return {error:r.status}
 return {data:await r.json()}
 }catch{return {error:503}}finally{clearTimeout(timer)}
}
export async function player(name){
 if(!/^[a-z0-9 _-]{1,12}$/i.test(name)||!name.trim())return Response.json({error:'Invalid name'},{status:400})
 const id=encodeURIComponent(name.trim().replaceAll('_',' '))
 const [his,wiki]=await Promise.all([get('https://secure.runescape.com/m=hiscore_oldschool/index_lite.json?player='+id),get('https://sync.runescape.wiki/runelite/player/'+id+'/STANDARD')])
 const w=wiki.data?.data||wiki.data||{}
 return Response.json({skills:Array.isArray(his.data?.skills)?his.data.skills:[],levels:w.levels||w.skills||{},quests:w.quests||{},hisError:his.error,wikiError:wiki.error},{headers:{'Cache-Control':'private, max-age=60'}})
}
export default {async fetch(request){
 const u=new URL(request.url)
 if(request.method!=='GET'&&request.method!=='HEAD')return new Response(null,{status:405})
 if(u.pathname.startsWith('/api/portrait/')){
 let key
 try{key=decodeURIComponent(u.pathname.slice(14))}catch{return new Response(null,{status:400})}
 if(!Object.hasOwn(portraits,key))return new Response(null,{status:404})
 const src='https://oldschool.runescape.wiki/images/'+encodeURIComponent(portraits[key].replaceAll(' ','_'))
 try{
 const res=await atlasRequest(src,604800)
 const type=res.headers.get('Content-Type')||''
 if(!/^image\/(png|webp|gif)/i.test(type))throw Error()
 return new Response(res.body,{headers:{'Content-Type':type,'Cache-Control':'public,max-age=604800'}})
 }catch{return Response.redirect(src,302)}
 }
 if(u.pathname==='/api/season')return seasonAPI()
 if(u.pathname.startsWith('/api/maps/')||u.pathname.startsWith('/api/footage/'))return guideAsset(request,u.pathname)
 if(u.pathname.startsWith('/api/atlas/'))return atlasAPI(u.pathname.slice(11))
 if(u.pathname.startsWith('/api/feed/'))return feed(u.pathname.slice(10))
 if(u.pathname.startsWith('/api/rs3/'))return rs3api(u)
 if(u.pathname==='/api/player')return player(u.searchParams.get('name')||'')
 const file=u.pathname==='/'?'index.html':u.pathname.slice(1)
 if(!Object.hasOwn(files,file))return new Response('Not found',{status:404})
 const [type,str]=files[file]
 return new Response(request.method==='HEAD'?null:/^(text|application\/json|image\/svg)/.test(type)?str:Uint8Array.from(atob(str),c=>c.charCodeAt(0)),{headers:{'Content-Type':type,'Cache-Control':type.startsWith('image')||type.startsWith('font')?'public,max-age=86400':'no-cache'}})
}}
