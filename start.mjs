import http from 'node:http'
import { Readable } from 'node:stream'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
await import('./build.mjs')
const {default:app}=await import('./dist/server/index.js')
const port=Number(process.env.PORT || 4173)
const site='http://127.0.0.1:'+port
const server=http.createServer(async(req,res)=>{
 try{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405).end();return}
  const request=new Request(site+req.url,{method:req.method,headers:req.headers})
  const result=await app.fetch(request)
  res.writeHead(result.status,Object.fromEntries(result.headers))
  if(!result.body||req.method==='HEAD'){res.end();return}
  const body=Readable.fromWeb(result.body)
  body.on('error',()=>res.destroy())
  res.on('close',()=>body.destroy())
  body.pipe(res)
 }catch(err){
  console.error(err.message)
  if(!res.headersSent)res.writeHead(500)
  res.end()
 }
})
server.listen(port,'127.0.0.1',()=>console.log('ScapeJourney is running at '+site+'   Press Ctrl+C to stop.'))
