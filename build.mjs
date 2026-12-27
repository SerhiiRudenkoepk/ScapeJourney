import fs from 'node:fs'
const assets={},types={svg:'image/svg+xml',json:'application/json',webp:'image/webp',js:'text/javascript; charset=utf-8',html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',png:'image/png',ttf:'font/ttf',txt:'text/plain'}
for(const file of fs.readdirSync('public',{recursive:true})){
 if(file==='portraits.json'||!fs.statSync('public/'+file).isFile()||/^(backdrop|hill|world|lato|ibm|inter|pixel)/.test(file))continue
 assets[file]=[types[file.split('.').pop()],fs.readFileSync('public/'+file).toString(/\.(js|html|json|css|svg|txt)$/.test(file)?'utf8':'base64')]
}
fs.mkdirSync('dist/server',{recursive:true});fs.mkdirSync('dist/.openai',{recursive:true})
if(fs.existsSync('.openai/hosting.json'))fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
fs.writeFileSync('dist/server/index.js',fs.readFileSync('feeds.mjs','utf8').replaceAll('export function','function')+'\nconst feedBackup='+fs.readFileSync('feed-snapshot.json','utf8')+'\n'+fs.readFileSync('public/media.js','utf8')+'\n'+fs.readFileSync('atlas-worker.mjs','utf8')+'\nconst portraits='+fs.readFileSync('public/portraits.json','utf8')+'\nconst itemPages='+JSON.stringify(Object.fromEntries(JSON.parse(fs.readFileSync('public/goods.json')).map(([id,name,page])=>[id,page||name])))+'\n'+fs.readFileSync('worker.mjs','utf8')+'\nconst files='+JSON.stringify(assets))
