const atlasAgent={'User-Agent':'ScapeJourney/1.0 (OSRS fan handbook)'}
async function atlasRequest(url,ttl){
 const res=await fetch(url,{headers:atlasAgent,signal:AbortSignal.timeout(9000),cf:{cacheEverything:true,cacheTtlByStatus:{'200-299':ttl,'400-599':0}}})
 if(!res.ok)throw Error('Upstream unavailable')
 return res
}
async function atlasAPI(path){
 const reply=(obj,ttl)=>Response.json(obj,{headers:{'Cache-Control':'public,max-age='+ttl}})
 try{
 if(path==='prices'){
 const {data}=await (await atlasRequest('https://prices.runescape.wiki/api/v1/osrs/latest',60)).json()
 if(data&&Object.keys(data).length>100)return reply(data,60)
 }
 const match=path.match(/^(icon|intro)\/(\d{1,5})$/)
 if(!match||!Object.hasOwn(itemPages,match[2]))return new Response(null,{status:404})
 const [,kind,id]=match
 if(kind==='icon'){
 const img=await atlasRequest('https://static.runelite.net/cache/item/icon/'+id+'.png',86400)
 if(!img.headers.get('content-type')?.includes('image/png'))throw Error()
 return new Response(img.body,{headers:{'Content-Type':'image/png','Cache-Control':'public,max-age=604800'}})
 }
 const page=encodeURIComponent(itemPages[id].replaceAll(' ','_'))
 const html=await (await atlasRequest('https://oldschool.runescape.wiki/w/'+page,86400)).text()
 return reply(itemIntro(html),86400)
 }catch{}
 return new Response(null,{status:503})
}
function itemIntro(html){
 const intro=html.split(/<h2\b/i)[0].replace(/<sup\b[^>]*>[\s\S]*?<\/sup>/gi,'')
 const paragraphs=Array.from(intro.matchAll(/<p>([\s\S]*?)<\/p>/gi),m=>m[1]).filter(x=>words(x).length>25).slice(0,4)
 const extra=html.split(/<h[23]\b/i).filter(s=>/^ id="(?:Obtaining|Acquisition|How_to_obtain|Getting|Creation|Gathering|Farming|Sources|Making|Where_to_find|Production|Growing|Fishing|Mining|Woodcutting|How_to_get)/i.test(s))
 const more=extra.flatMap(s=>Array.from(s.matchAll(/<p>([\s\S]*?)<\/p>/gi),m=>m[1])).slice(0,3)
 const related=new Set()
 for(const s of paragraphs.concat(more))for(const m of s.matchAll(/href="\/w\/([^"#?]+)"/g)){
 try{const t=decodeURIComponent(m[1]).replaceAll('_',' ');if(!t.includes(':'))related.add(t)}catch{}
 }
 const excerpt=arr=>arr.map(words).join(' ').replace(/ +([.,;!?])/g,'$1').replace(/^(.{0,1000})\s[\s\S]{180,}$/,'$1…')
 return {intro:excerpt(paragraphs),obtain:excerpt(more),links:[...related].slice(0,35)}
}
async function guideAsset(request,path){
 const tile=path.match(/^\/api\/maps\/([0-3])\/(\d{1,2})\/(\d{1,2})\.png$/),clip=path.match(/^\/api\/footage\/(\d{1,2})$/)
 let url
 if(tile&&+tile[2]<=35&&+tile[3]<=90)url='https://raw.githubusercontent.com/Explv/osrs_map_tiles/master/'+tile[1]+'/7/'+tile[2]+'/'+tile[3]+'.png'
 if(clip&&footage[+clip[1]])url='https://oldschool.runescape.wiki/images/'+encodeURIComponent(footage[+clip[1]].replaceAll(' ','_'))
 if(!url)return new Response(null,{status:404})
 const headers={...atlasAgent},range=request.headers.get('range')
 if(range&&clip&&/^bytes=\d+-\d*$/.test(range))headers.Range=range
 try{
 const r=await fetch(url,{headers,signal:AbortSignal.timeout(25000),cf:{cacheEverything:true,cacheTtlByStatus:{'200':86400,'400-599':0}}})
 if(!r.ok||! /^(image\/(png|gif)|video\/mp4)/.test(r.headers.get('Content-Type')))throw Error()
 const h=new Headers({'Cache-Control':'public,max-age=86400'})
 for(const k of ['content-type','content-range','accept-ranges','content-length'])if(r.headers.has(k))h.set(k,r.headers.get(k))
 return new Response(r.body,{status:r.status,headers:h})
 }catch{return new Response(null,{status:502})}
}
// Look up the current seasonal banner and validate both dates on the event page.
async function seasonalWiki(title){
 const url='https://oldschool.runescape.wiki/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&redirects=1&titles='+encodeURIComponent(title)
 const data=await (await atlasRequest(url,1800)).json()
 return Object.values(data.query.pages)[0]?.revisions?.[0]?.slots?.main?.['*']||''
}
function wikiEventDate(s,key){
 const raw=s.split('\n').find(l=>l.split('=')[0].replace(/[ |]/g,'')===key)?.split('=')[1]?.replace(/[\[\]]/g,'').trim()
 return /^\d{1,2} [A-Za-z]+ 20\d\d$/.test(raw)?Date.parse(raw+' 00:00:00 GMT'):NaN
}
async function seasonAPI(){
 try{
 const banner=await seasonalWiki('Template:Old School RuneScape Wiki/Events')
 const page=banner.match(/\[\[(20\d\d [A-Za-z '-]{2,45} event)[|\]]/i)?.[1]
 if(page){
 const raw=await seasonalWiki(page)
 const start=wikiEventDate(raw,'release'),end=wikiEventDate(raw,'removal')
 if(start<=Date.now()&&Date.now()<end){
 const title=raw.match(/^\|name\s*=\s*([^\n{}\[\]|]{1,85})$/m)?.[1]?.trim()||page
 const intro=banner.match(/^\|desc\s*=\s*(.+)$/m)?.[1]?.replace(/\[\[(?:[^|\]]+\|)?([^\]]+)\]\]/g,'$1').split(/(?<=[.!?])\s/)[0]
 const quote=intro&&intro.length<180&&!/[{}<>|]/.test(intro)&&intro.split(/\s+/).length<=25?intro:null
 return Response.json({page,title,start,end,quote,speaker:'OSRS Wiki'},{headers:{'Cache-Control':'public,max-age=900'}})
 }
 }
 }catch{}
 return Response.json(null,{headers:{'Cache-Control':'public,max-age=300'}})
}
