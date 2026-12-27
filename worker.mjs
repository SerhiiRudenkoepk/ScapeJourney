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
 if(u.pathname==='/api/player')return player(u.searchParams.get('name')||'')
 const file=u.pathname==='/'?'index.html':u.pathname.slice(1)
 if(!Object.hasOwn(files,file))return new Response('Not found',{status:404})
 const [type,str]=files[file]
 return new Response(request.method==='HEAD'?null:/^(text|application\/json|image\/svg)/.test(type)?str:Uint8Array.from(atob(str),c=>c.charCodeAt(0)),{headers:{'Content-Type':type,'Cache-Control':type.startsWith('image')||type.startsWith('font')?'public,max-age=86400':'no-cache'}})
}}
