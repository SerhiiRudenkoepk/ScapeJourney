// One persistent switch and one weather layer for the whole handbook.
const bannerArt={
 krilliscape:[1,'M5 10 16 6l10 4 11-4v26l-11 4-10-4-11 4Z M16 6v26M26 10v26M29 15l5 5m-5 0 5-5M9 26l3-3m7-3 3-2'],
 home:[1,'M5 38V12h7v6h6V8h6v10h6v-6h7v26H25V27a4 4 0 0 0-8 0v11Z M21 8V3h9l-3 3 3 2Z'],
 lands:[3,'M21 2l4 14 15 5-15 4-4 15-4-15-15-4 15-5Z M21 2v19l4-5M21 40V21l-4 4M2 21h19l-4-5M40 21H21l4 4'],
 skills:[7,'M21 3l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1Z'],
 quests:[5,'M7 5h24a5 5 0 0 1 5 5v21h-6v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-3h19v3a4 4 0 0 0 4 4 M7 31V10a5 5 0 0 1 5-5 M30 31V10a5 5 0 0 1 5-5 M12 14h12M12 20h12M12 26h7'],
 npcs:[0,'M5 37c0-9 5-12 11-14-10-6-5-19 5-19s15 13 5 19c6 2 11 5 11 14Z M15 25l6 7 6-7'],
 items:[4,'M3 19l7-10h22l7 10v16H3Z M3 20h36M10 19l5-10v26M32 19l-5-10v26M18 19h6v7h-6Z'],
 novice:[1,'M21 36Q13 30 3 33V8q10-2 18 4 8-6 18-4v25q-10-3-18 3V12M8 15l8 2M8 21l8 2M34 15l-8 2M34 21l-8 2'],
 combat:[7,'M6 4l7 2 20 24-3 3L6 11ZM25 36l11-11M32 32l6 6M36 4l-7 2-8 10 5 5 10-10ZM16 21l-7 9 3 3 9-7M6 25l11 11M10 32l-6 6'],
 raids:[2,'M21 4L5 10v9c0 10 9 16 16 20 7-4 16-10 16-20v-9ZM21 10v21M12 18h18'],
 dungeons:[6,'M4 37V19a17 17 0 0 1 34 0v18ZM11 37V19a10 10 0 0 1 20 0v18M17 11v26M25 11v26M11 22h20'],
 travel:[3,'M21 2v37M6 8h28l6 6-6 6H6ZM36 24H8l-6 5 6 5h28Z'],
 money:[4,'M4 13c0-9 34-9 34 0s-34 9-34 0v16c0 10 34 10 34 0V13M4 21c0 10 34 10 34 0'],
 news:[0,'M5 5h27v28a4 4 0 0 0 8 0V14h-8M36 37H9a4 4 0 0 1-4-4ZM11 11h15v8H11ZM11 25h15M11 31h9'],
 pets:[2,'M13 21c-6 7-5 15 1 15l7-2 7 2c6 0 7-8 1-15-5-7-11-7-16 0ZM5 13a3 5 0 1 0 6 0 3 5 0 1 0-6 0M14 8a3 5 0 1 0 6 0 3 5 0 1 0-6 0M23 8a3 5 0 1 0 6 0 3 5 0 1 0-6 0M32 13a3 5 0 1 0 6 0 3 5 0 1 0-6 0'],
 achievements:[1,'M11 5h20v9q0 12-10 12T11 14ZM11 9H4q0 11 9 11M31 9h7q0 11-9 11M21 26v8M12 37h18M16 33h10'],
 polls:[5,'M7 5h28v33H7ZM12 14l4 4 12-9M13 25h16M13 31h10']
}
function paintBanner(page,skill){
 const [scene,path]=bannerArt[page]||bannerArt.home
 const hero=document.getElementById('hero')
 hero.style.setProperty('--winter-region','url(winter'+(scene<4?1:2)+'.webp)')
 hero.style.setProperty('--region','url(regions'+(scene<4?1:2)+'.webp)')
 hero.style.setProperty('--row',(scene%4*33.1+.35)+'%')
 hero.querySelector('.seal').innerHTML=skill?glyph(skill):'<svg viewBox="0 0 42 42" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="'+path+'"/></svg>'
}
;(()=>{
 const root=document.documentElement,button=document.getElementById('snowSwitch'),key='scape.christmas'
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const layer=document.createElement('div')
 layer.id='snowfall';layer.setAttribute('aria-hidden','true')
 const garland=document.createElement('div')
 garland.className='festoon';garland.setAttribute('aria-hidden','true')
 // Evergreen sprigs, looping gold wire and glass bulbs.
 const bulbs=['#ff5651','#ffdc6b','#7ee5c2','#91c8ff']
 let strand='<path d="M0 1Q60 23 120 1" stroke="#70542f" stroke-width="1.5" fill="none"/>'
 for(let i=0;i<4;i++){
  const x=15+30*i,y=2+42*x/120*(1-x/120)
  strand+='<g transform="translate('+x+' '+y+')" color="'+bulbs[i]+'"><path stroke="#413520" stroke-width="4" d="M0 0v4"/><ellipse cy="6" rx="3.1" ry="4" fill="currentColor" stroke="#5b432a" stroke-width=".7"/><ellipse cx="-1" cy="5" rx=".8" ry="1.5" fill="white"/></g>'
 }
 const cord='<svg xmlns="http://www.w3.org/2000/svg" width="120" height="28">'+strand+'</svg>'
 garland.style.backgroundImage='url("data:image/svg+xml,'+encodeURIComponent(cord)+'")'
 document.getElementById('hero').append(garland)
 const mist=document.createDocumentFragment()
 for(let i=0;i<86;i++){
  const f=document.createElement('i'),size=1.6+Math.random()*3.4
  f.style.cssText='left:'+Math.random()*100+'%;width:'+size+'px;opacity:'+(0.35+size*.1)+';animation-duration:'+(26-size*3+Math.random()*4)+'s;animation-delay:-'+Math.random()*28+'s;--drift:'+(Math.random()*110-55)+'px;--still:'+Math.random()*100+'%'
  mist.append(f)
 }
 layer.append(mist)
 function label(){
  const de=root.lang==='de',on=button.getAttribute('aria-checked')==='true'
  button.setAttribute('aria-label',de?'Schnee und Weihnachtsdekoration':'Snow and Christmas decorations')
  button.title=de?(on?'Schnee ausschalten':'Schnee einschalten'):(on?'Turn snow off':'Turn snow on')
 }
 function set(on){
  button.setAttribute('aria-checked',String(on))
  root.classList.toggle('christmas',on)
  if(on)document.body.append(layer);else layer.remove()
  label()
 }
 function restore(){
  let pref
  try{pref=localStorage.getItem(key)}catch{}
  set(pref==null?new Date().getMonth()===11&&!reduced.matches:pref==='on')
 }
 button.onclick=()=>{
  const on=button.getAttribute('aria-checked')!=='true'
  set(on)
  try{localStorage.setItem(key,on?'on':'off')}catch{}
 }
 new MutationObserver(label).observe(root,{attributes:true,attributeFilter:['lang']})
 window.addEventListener('storage',e=>{if(e.key===key)restore()})
 reduced.addEventListener('change',restore)
 restore()
})()

// Only the regional artwork changes. Progress, quest selection and equipment stay intact.
function regionalView(target){
 const [page,id,sub]=location.hash.slice(1).split('/')
 const current=page==='quests'?(id==='all'?byQuest.get(sub):fullRoute.find(q=>q.id===id)):null
 let label=''
 try{label=decodeURIComponent(id||'').replaceAll('_',' ')}catch{}
 const hot=/\b(?:desert|al kharid|kharidian|uzer|nardah|sophanem|pollnivneach|shantay|bedabin|menaphos|necropolis|agility pyramid|ancient vault|kalphite|scabaras|smoke dungeon|water ravine dungeon|giants['’] foundry|tombs of amascut)\b/i
 const dryQuest=q=>q&&(hot.test(q.area)||hot.test(q.start))
 const dryPage=page==='lands'&&hot.test(label)||page==='raids'&&hot.test(raids[id]?.[1]||'')||dryQuest(current)
 const dry=page==='achievements'&&['Desert','Kalphite Queen','Tempoross','Leviathan'].includes(feats.find(z=>z[0]===id)?.[1])||page==='pets'&&['kalphiteprincess','tinytempor','tumekensguardian'].includes(id)||dryPage||dryQuest(target)
 document.documentElement.classList.toggle('desert',!!dry)
 const place=target?.area||'Gielinor'
 const scene=dryQuest(target)?5:regionMap[place]||0
 return {place,scene}
}
