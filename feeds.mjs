const newsHost='https://secure.runescape.com/m=news/',pollHost='https://oldschool.runescape.com/polls/'
const words=s=>String(s||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]*>/g,' ').replace(/&(amp|quot|apos|nbsp|lt|gt|#\d+|#x[\da-f]+);/gi,(_,k)=>k.startsWith('#')?String.fromCodePoint(Math.min(1114111,Number(k.slice(1).replace(/^x/,'0x')))):({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '})[k]).replace(/\s+/g,' ').trim()
export function articles(html){
 const items=[]
 for(const [,s] of html.matchAll(/<(?:item|article)\b[^>]*>([\s\S]*?)<\/(?:item|article)>/gi)){
 const title=words(s.match(/<(?:title|h4)\b[^>]*>([\s\S]*?)<\/(?:title|h4)>/i)?.[1])
 const url=words(s.match(/<link>(.*?)<\/link>/i)?.[1]||s.match(/href=['"]([^'"]+)/i)?.[1])
 const date=Date.parse(s.match(/<pubDate>(.*?)<\/pubDate>/i)?.[1]||s.match(/datetime=['"]([^'"]+)/i)?.[1])
 const type=words(s.match(/<(?:category|h5)\b[^>]*>([\s\S]*?)<\/(?:category|h5)>/i)?.[1])||'News'
 if(title&&url.startsWith(newsHost)&&Number.isFinite(date))items.push({title,url,date,type})
 }
 return items.sort((a,b)=>b.date-a.date)
}
export function pollList(html){
 const list=new Map()
 const fragments=new Map(Array.from(html.matchAll(/<div hidden id="S:([a-z0-9]+)">([\s\S]*?)<\/div><script>/gi),m=>[m[1],m[2]]))
 html=html.replace(/<template id="P:([a-z0-9]+)"><\/template>/gi,(_,id)=>fragments.get(id)||'')
 for(const [,path,s] of html.matchAll(/<a\b[^>]*href="(?:[^"]*\/polls\/)?(20\d\d\/\d+)"[^>]*>([\s\S]*?)<\/a>/gi)){
 const title=words(s.match(/data-testid="CardTitle">([\s\S]*?)<\/h\d>/)?.[1])
 const type=words(s.match(/data-testid="CardTag">([^<]+)/)?.[1])||'Poll'
 const [date,end]=Array.from(s.matchAll(/datetime="([^"]+)"/gi),m=>Date.parse(m[1]))
 if(title&&date&&end)list.set(path,{title,type,date,end,path,url:pollHost+path})
 }
 return [...list.values()].sort((a,b)=>b.date-a.date)
}
export function pollInfo(html){
 // Read embedded page data without executing any scripts.
 let data=''
 for(const [,chunk] of html.matchAll(/self\.__next_f\.push\((\[1,"[\s\S]*?"\])\)<\/script>/g)){
 try{data+=JSON.parse(chunk)[1]}catch{}
 }
 const mark='"pollData":',start=data.indexOf(mark)
 if(start<0)return null
 let depth=0,quote=false
 for(let i=start+mark.length;i<data.length;i++){
 const c=data[i]
 if(quote&&c==='\\'){i++;continue}
 if(c==='"')quote=!quote
 if(quote)continue
 if(c==='{')depth++
 if(c==='}'&&--depth===0){
 const p=JSON.parse(data.slice(start+mark.length,i+1))
 const closed=p.state==='POLL_STATE_FINISHED'
 const questions=p.blocks.filter(b=>b.question).map(({text,question:q})=>({
 title:words(text),skipped:closed?q.skipCount:null,answers:closed?q.answerCount:null,
 options:(q.options||[]).map((o,j)=>({name:words(o.text),count:closed?q.voteCounts?.[j]:null,pct:closed&&Number.isFinite(q.votePercentages?.[j])?q.votePercentages[j]/10:null}))
 }))
 const blog=p.blocks.find(b=>b.params?.block_destination_url?.startsWith(newsHost))?.params.block_destination_url
 return {questions,blog,closed,votes:closed?p.votes:null}
 }
 }
 return null
}
async function source(url){
 const r=await fetch(url,{headers:{'User-Agent':'ScapeJourney/1.0 (OSRS fan handbook)','Accept':'text/html,application/rss+xml,application/xml'},signal:AbortSignal.timeout(8500),cf:{cacheEverything:true,cacheTtlByStatus:{'200-299':900,'400-599':0}}})
 if(!r.ok)throw Error('Source unavailable')
 const bytes=await r.arrayBuffer()
 try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes)}catch{return new TextDecoder('windows-1252').decode(bytes)}
}
async function feed(path){
 const [kind,year,part]=path.split('/')
 const key=path.replaceAll('/','-')
 if(!/^(news(\/20\d\d\/(?:[1-9]|1[012]))?|polls(\/20\d\d(\/\d{1,6})?)?)$/.test(path)||year&&(+year<2013||+year>new Date().getUTCFullYear()))return new Response(null,{status:404})
 const reply=(items,snapshot=false)=>Response.json({items,snapshot},{headers:{'Cache-Control':'public,max-age=300'}})
 try{
 let items
 if(kind==='news'){
 if(!year)try{items=articles(await source(newsHost+'latest_news.rss?oldschool=true'))}catch{}
 if(!items?.length)items=articles(await source(newsHost+'archive?oldschool=1'+(year?'&year='+year+'&month='+part:'')))
 }else{
 const html=await source(pollHost+(year||'latest')+(part?'/'+part:''))
 items=part?pollInfo(html):pollList(html)
 }
 if(items?.length||items?.questions?.length)return reply(items)
 }catch{}
 if(feedBackup[key])return reply(feedBackup[key],true)
 return Response.json({error:'Unavailable'},{status:503})
}
