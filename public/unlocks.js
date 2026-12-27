const prayerData=[
[1,'Thick Skin',36,'+5% Defence'],
[4,'Burst of Strength',36,'+5% Strength'],
[7,'Clarity of Thought',36,'+5% Attack'],
[8,'Sharp Eye',36,'+5% Ranged accuracy and strength'],
[9,'Mystic Will',36,'+5% Magic accuracy and magic defence'],
[10,'Rock Skin',6,'+10% Defence'],
[13,'Superhuman Strength',6,'+10% Strength'],
[16,'Improved Reflexes',6,'+10% Attack'],
[19,'Rapid Restore',36,'Restores reduced stats twice as fast, excluding Prayer and Hitpoints.'],
[22,'Rapid Heal',18,'Doubles natural Hitpoints recovery.'],
[25,'Protect Item',18,'Keep one extra item on death. Disabled in high-risk worlds and some PvP activities.'],
[26,'Hawk Eye',6,'+10% Ranged accuracy and strength'],
[27,'Mystic Lore',6,'+10% Magic accuracy and magic defence, +1% Magic damage'],
[28,'Steel Skin',3,'+15% Defence'],
[31,'Ultimate Strength',3,'+15% Strength'],
[34,'Incredible Reflexes',3,'+15% Attack'],
...[['Magic','magic'],['Missiles','ranged'],['Melee','melee']].map(([n,s],i)=>[37+3*i,'Protect from '+n,3,'Blocks most '+s+' monster hits and usually reduces '+s+' damage from players by 40%. Some attacks bypass protection.']),
[44,'Eagle Eye',3,'+15% Ranged accuracy and strength'],
[45,'Mystic Might',3,'+15% Magic accuracy and magic defence, +2% Magic damage'],
[46,'Retribution',12,'On death, deal damage to nearby enemies up to 25% of your Prayer level.'],
[49,'Redemption',6,'Below 10% Hitpoints, spend remaining Prayer to heal 25% of your Prayer level.'],
[52,'Smite',2,'Drain an opponent’s Prayer by 25% of the damage you deal.'],
[55,'Preserve',18,'Boosted stats last 50% longer. Activate at least 15 seconds before the next drain.','Torn prayer scroll · Chambers of Xeric'],
[60,'Chivalry',3,'+15% Attack, +18% Strength, +20% Defence','65 Defence · Knight Waves Training Grounds',"King's Ransom"],
[62,'Deadeye',3,'+18% Ranged accuracy and strength, +5% Defence. Replaces Eagle Eye.','Deadeye prayer scroll · Royal Titans'],
[63,'Mystic Vigour',3,'+18% Magic accuracy and magic defence, +3% Magic damage, +5% Defence. Replaces Mystic Might.','Mystic vigour prayer scroll · Royal Titans'],
[70,'Piety',1.5,'+20% Attack, +23% Strength, +25% Defence','70 Defence · Knight Waves Training Grounds',"King's Ransom"],
[74,'Rigour',1.5,'+20% Ranged accuracy, +23% Ranged strength, +25% Defence','70 Defence · Dexterous prayer scroll · Chambers of Xeric'],
[77,'Augury',1.5,'+25% Magic accuracy and magic defence, +4% Magic damage, +25% Defence','70 Defence · Arcane prayer scroll · Chambers of Xeric'],
[84,'Zeal',1.5,'+25% Attack, +28% Strength, +25% Defence. Replaces Piety.','75 Attack and Strength · Piety · Horn of Bran unlock from The Fractured Archive']
]
const spellQuests={
'Kourend Castle Teleport':'Client of Kourend','Ardougne Teleport':'Plague City','Civitas illa Fortis Teleport':"Twilight's Promise",'Iban Blast':'Underground Pass','Watchtower Teleport':'Watchtower','Trollheim Teleport':"Eadgar's Ruse",'Teleport to Boat':'Pandemonium','Summon Boat':'Pandemonium','Ape Atoll Teleport (standard)':'Recipe for Disaster','Ape Atoll Teleport (Arceuus)':'Monkey Madness I','Salve Graveyard Teleport':'Priest in Peril',"Fenkenstrain's Castle Teleport":'Priest in Peril','West Ardougne Teleport':'Biohazard','Harmony Island Teleport':'The Great Brain Robbery','Barrows Teleport':'Priest in Peril'
}
const spellNotes={
'Confuse':'Reduces enemy Attack by 5%.','Weaken':'Reduces enemy Strength by 5%.','Curse':'Reduces enemy Defence by 5%.','Stun':'Reduces enemy Attack by 10%.','Enfeeble':'Reduces enemy Strength by 10%.','Vulnerability':'Reduces enemy Defence by 10%.',
'Bind':'Hold a target for 5 seconds.','Snare':'Hold a target for 10 seconds.','Entangle':'Hold a target for 15 seconds.',
'Tele Block':'Prevent a player from teleporting for up to 5 minutes in PvP.','Crumble Undead':'Only damages eligible undead targets.','Telekinetic Grab':'Pick up a visible ground item from a distance.',
'Superheat Item':'Supply ore, any required coal and the Smithing level for the bar. No furnace needed.',
'Monster Inspect':'Check a monster’s combat information and weaknesses.',
'High Level Alchemy':'Turn one eligible item into coins. A staff of fire covers all five fire runes.',
'Low Level Alchemy':'Turn an eligible item into coins at the lower alchemy rate.',
'Bones to Bananas':'Convert eligible bones in your inventory to bananas.','Bones to Peaches':'Bring eligible bones. Buy the spell unlock at the Mage Training Arena.',
'Iban Blast':'Equip a charged Iban’s staff (50 Attack). Uses a staff charge.',
'Magic Dart':'Requires 55 Slayer and a compatible weapon such as a Slayer’s staff.',
'Teleport to House':'Requires a player-owned house. Choose inside or outside the portal.',
'Summon Boat':'Call your boat to a mooring point. Install a teleport focus first. Unload valuable cargo before casting.',
'Teleport to Boat':'Travel to your boat. Install a greater teleport focus first.',
'Ape Atoll Teleport (standard)':'Free King Awowogei. Bring one banana in addition to the runes.',
'Charge':'Boost god spells for 7 minutes while wearing the matching god cape.',
'Teleport to Target':'Requires the Target teleport scroll unlock and an assigned PvP target.',
'Minigame Teleport':'Choose an eligible activity. Shares a 20-minute timer with other minigame teleports.',
'Bake Pie':'Bake raw pies from your inventory without burning them.',
'Geomancy':'Check the condition of your farming patches remotely.',
'Cure Plant':'Treat one diseased farming patch.','Cure Me':'Remove poison from yourself.','Cure Other':'Remove poison from another player.','Cure Group':'Treat poison on yourself and nearby players.',
'Monster Examine':'Inspect a monster’s combat stats, defences and weaknesses.',
'Astral Contact':'Speak remotely to a supported NPC, such as a Slayer master.',
'Humidify':'Fill eligible empty containers with water.','Hunter Kit (spell)':'Conjure a kit of basic Hunter supplies.',
'Ourania Teleport':'Speak to Baba Yaga about Ourania first.',
'Stat Spy':'Inspect another player’s current skill levels.',
'Spin Flax':'Spin up to 5 flax into bow strings. Requires 10 Crafting.',
'Superglass Make':'Bring buckets of sand and seaweed, soda ash or giant seaweed to make molten glass.',
'Tan Leather':'Tan up to five eligible hides per cast.',
'Dream':'Rest to recover Hitpoints faster. Movement interrupts the spell.',
'String Jewellery':'String unstrung amulets without balls of wool.',
'Stat Restore Pot Share':'Share a dose of a compatible restore potion with nearby allies.',
'Magic Imbue':'Craft combination runes without a matching talisman for about 12 seconds.',
'Fertile Soil':'Apply supercompost to a patch. Bring three volcanic ash for ultracompost after unlocking the upgrade.',
'Boost Potion Share':'Share a dose of a compatible boosting potion with nearby allies.',
'Plank Make':'Supply one log, coins and the Woodcutting level for that log.',
'Recharge Dragonstone':'Recharge glories. Legends’ Quest also allows combat bracelets and skills necklaces.',
'Energy Transfer':'Spend special attack energy and Hitpoints to replenish another player’s energy.',
'Heal Other':'Transfer up to 75% of your current Hitpoints to another player.',
'Vengeance Other':'Let another player reflect 75% of the next damaging hit.',
'Vengeance':'Reflect 75% of the next damaging hit. Cooldown of 30 seconds.',
'Heal Group':'Distribute your Hitpoints among nearby injured players.',
'Spellbook Swap':'Cast one spell from another unlocked spellbook. Bring its runes as well.',
'Shadow Veil':'Chance to avoid damage and stunning when a pickpocket fails.',
'Dark Lure':'Draw a suitable creature towards you.',
'Mark of Darkness':'Enhance Arceuus combat spells, including demonbane attacks.',
'Vile Vigour':'Convert remaining Prayer points into run energy.',
'Degrime':'Clean eligible grimy herbs in your inventory at half the usual Herblore XP.',
'Ward of Arceuus':'Reduce incoming damage from demons and protect against corruption.',
'Resurrect Crops':'Attempt to revive a dead patch. Success improves with Magic level.',
'Death Charge':'Recover special attack energy by killing a target within the spell window.',
'Demonic Offering':'Offer up to three demonic ashes for Prayer XP and Prayer restoration.',
'Sinister Offering':'Offer up to three eligible bones for Prayer XP and Prayer restoration.'
}
function makeSpell([name,book,level,xp,runes,type]){
 const quests=[],extra=[]
 if(book==='Ancient'){quests.push('Desert Treasure I');extra.push('50 Magic required for the quest')}
 if(book==='Lunar'){
 quests.push('Lunar Diplomacy');extra.push('65 base Magic and 40 Defence')
 if(/^(Monster Examine|Humidify|Hunter Kit|Stat Spy|Dream$|Plank Make|Spellbook Swap)/.test(name))quests.push('Dream Mentor')
 if(/^(Tan Leather|Recharge Dragonstone)/.test(name))extra.push('Hard Fremennik Diary')
 }
 if(book==='Arceuus'){
 extra.push('Switch at Tyss, Dark Altar')
 if(type!=='teleport'&&!/Reanimation|Resurrect Crops|Ghostly Grasp|Inferior Demonbane/.test(name))quests.push('A Kingdom Divided')
 }
 if(spellQuests[name])quests.push(spellQuests[name])
 const free=name==='Minigame Teleport'||book==='Standard'&&(/^(Wind|Water|Earth|Fire) (Strike|Bolt|Blast)$|^Lvl-[1-4] Enchant$/.test(name)||['Lumbridge Home Teleport','Confuse','Weaken','Bones to Bananas','Curse','Bind','Low Level Alchemy','Varrock Teleport','Lumbridge Teleport','Telekinetic Grab','Falador Teleport','Crumble Undead','Monster Inspect','Superheat Item','Snare','High Level Alchemy','Tele Block'].includes(name))
 let effect=spellNotes[name]
 if(!effect){
 if(/Home Teleport/.test(name))effect='Return to the spellbook’s home destination. Shared 30-minute cooldown. Interruptible.'
 else if(/^Tele Group|^Teleother/.test(name))effect='Teleport consenting '+(name.startsWith('Tele Group')?'nearby players and yourself':'target player')+'. Allies need Accept Aid enabled.'
 else if(type==='teleport')effect='Travel to '+({Paddewwa:'Edgeville Dungeon',Senntisten:'the Dig Site',Kharyrll:'Canifis',Lassar:'Ice Mountain',Dareeyak:'Wilderness level 23',Carrallanger:'Wilderness level 19',Annakarl:'Wilderness level 47',Ghorrock:'Wilderness level 45',Respawn:'your respawn point',Cemetery:'the Forgotten Cemetery in the Wilderness'}[name.split(' ')[0]]||name.split(' Teleport')[0])+'.'
 else if(name.startsWith('Enchant Crossbow'))effect='Enchant up to ten matching gem-tipped bolts per cast.'
 else if(name.startsWith('Lvl-'))effect='Enchant eligible '+['','sapphire or opal','emerald or jade','ruby or red topaz','diamond','dragonstone','onyx','zenyte'][name[4]]+' jewellery.'
 else if(name.startsWith('Charge '))effect='Bring one unpowered orb to the matching elemental obelisk.'
 else if(/Guthix|Zamorak|Saradomin/.test(name))effect='Equip a compatible god staff. Cast 100 times inside the Mage Arena to unlock outside use.'
 else if(book==='Ancient')effect=(/Burst|Barrage/.test(name)?'Area attack':'Single target')+' · '+({Ice:'freezes for '+({Rush:5,Burst:10,Blitz:15,Barrage:20}[name.split(' ')[1]])+' seconds',Smoke:'can poison enemies',Shadow:'reduces Attack',Blood:'heals you for 25% of damage dealt'}[name.split(' ')[0]])+'.'
 else if(/Reanimation/.test(name))effect='Use an eligible ensouled head near the Dark Altar or where it dropped. Kill the creature for Prayer XP.'
 else if(/Resurrect /.test(name))effect='Carry the Book of the dead and spend '+(level===38?2:level===57?4:6)+' Prayer points to summon a '+(name.endsWith('Ghost')?'Magic':name.endsWith('Skeleton')?'Ranged':'Melee')+' thrall.'
 else if(/Demonbane/.test(name))effect='Only damages demons. Mark of Darkness increases its effectiveness.'
 else if(/Grasp/.test(name))effect='Deal damage with a chance to immobilise the target.'
 else if(/Corruption/.test(name))effect='Inflict corruption in PvP to drain Prayer over time.'
 else effect='Single-target elemental attack. Check the monster’s elemental weakness for extra damage.'
 }
 return {name,book,level,xp,runes,type,quests,extra:extra.join(' · '),free,effect}
}
const abilities={Magic:spellData.map(makeSpell),Prayer:prayerData.map(([level,name,seconds,effect,extra,quest])=>({level,name,seconds,effect,extra,quests:quest?[quest]:[],free:level<=45}))}
function abilitySprite(id){
 return '<img alt="" draggable="false" src="'+sprites[id]+'">'
}
function symbolFor(z){
 const id=norm(z.name)
 return '<span class="gameicon">'+abilitySprite(id)+(sprites[id+'tip']?abilitySprite(id+'tip'):'')+'</span>'
}
function castingCost(z){
 if(z.seconds)return '<strong>Prayer drain</strong><div class="drain">1 point every '+z.seconds+' s · '+ +(60/z.seconds).toFixed(2)+' per minute</div>'
 const runes=z.runes?z.runes.split(', ').map(pair=>{
 const [count,name]=pair.split(' ')
 const id=typeof itemWords==='undefined'?null:itemWords[name.toLowerCase()+' rune']
 const icon='<span>'+abilitySprite(norm(name)+'rune')+count+' '+name+'</span>'
 return id?anchor('items/'+id,icon):icon
 }).join(''):'No runes'
 return '<strong>Runes per cast · '+z.xp+' base XP</strong><div class="runeLine">'+runes+'</div>'
}
function unlockPanel(n){
 if(!abilities[n])return ''
 return '<section class="unlock"><div class="utop"><h2>'+(n==='Magic'?'Spellbooks':'Prayers')+'</h2><a href="#methods" id="skipTraining">Training route ↓</a></div><div class="utools"><input type=search aria-label="Find an unlock" id="usearch" placeholder="'+(n==='Magic'?'Spell, rune or quest…':'Prayer, effect or scroll…')+'">'+(n==='Magic'?'<select id="book" aria-label="Spellbook"><option value="">All books</option><option>Standard</option><option>Ancient</option><option>Lunar</option><option>Arceuus</option></select>':'')+'<select id="band" aria-label="Unlock levels"><option value="">All levels</option><option value="met">Level reached</option><option value="future">Upcoming</option></select></div><div id="nextUnlock"></div><div class="usplit"><div class="gamebox"><div class="boxlabel"><span>'+n+'</span><small>Required level</small></div><div id="ulist" aria-label="'+n+' unlocks"></div></div><div id="udetail" aria-live="polite"></div></div><small><span class="pointerHint">Hover to inspect. Click to keep details open. </span><span class="touchHint">Tap an icon for details. </span>'+(n==='Prayer'?'Drain assumes one active prayer and no Prayer bonus. Activating prayers gives no XP.':'Rune totals are per cast before equipment bonuses. Damage can add extra XP.')+'</small><dialog id="abilitySheet" aria-label="Ability details"><div class="sheetControls"><button data-step="-1">‹ Prev</button><button data-step="1">Next ›</button><button data-dismiss>Close ×</button></div><div id="sheetInfo" aria-live="polite"></div></dialog></section>'
}
function levelXP(level){let points=0;for(let i=1;i<level;i++)points+=Math.floor(i+300*2**(i/7));return Math.floor(points/4)}
function setupUnlocks(n){
 const container=$('#ulist')
 if(!container)return ()=>{}
 const search=$('#usearch'),book=$('#book'),band=$('#band'),live=profile().levels?.[norm(n)]
 const target=location.hash.split('/')[2], sheet=$('#abilitySheet'),detail=$('#udetail')
 const compact=matchMedia('(max-width: 720px), (hover: none)')
 let pinned=abilities[n].find(z=>norm(z.name)===target)
 let preview,chosen,locked=false,rows=[],initial=true
 function draw(){
 const level=+$('#readLevel').value, term=search.value.trim().toLowerCase()
 rows=abilities[n].filter(z=>(!$('#f2p').checked||z.free)&&(!book?.value||z.book===book.value||z.book==='All')&&(!band.value||(band.value==='met'?z.level<=level:z.level>level))&&[z.name,z.runes,z.type,z.book,z.effect,z.extra,...z.quests].join(' ').toLowerCase().includes(term))
 const next=rows.find(z=>z.level>level)
 $('#nextUnlock').textContent=rows.length+' '+(n==='Magic'?'spell':'prayer')+(rows.length===1?'':'s')+(next?'   ·   Next at '+next.level+' — '+rows.filter(z=>z.level===next.level).map(z=>z.name).join(' / '):rows.length?'   ·   All shown levels reached':'   ·   Try a different filter')
 locked=false
 container.innerHTML=rows.map((z,i)=>'<button data-row="'+i+'" aria-label="'+esc(z.name)+', '+n+' level '+z.level+'" class="'+(z.level<=level?'met':'')+'">'+symbolFor(z)+'<b>'+z.level+'</b></button>').join('')
 if(!rows.length){container.innerHTML='<span class="noicons">No matching icons</span>';detail.textContent='Try a different search or level.';return}
 function show(z,open=false){
 const i=rows.indexOf(z)
 if(i<0)return
 chosen=i
 container.querySelector('[aria-current]')?.removeAttribute('aria-current')
 container.children[i].setAttribute('aria-current','true')
 const synced=live?.level===level&&live.xp!=null
 const gap=levelXP(z.level)-(synced?live.xp:levelXP(level))
 const status=z.level<=level?'Level reached':Math.max(0,gap).toLocaleString('en-US')+' XP '+(synced?'remaining':'from start of Lv '+level)
 const info='<div class="detailTitle">'+symbolFor(z)+'<div><small>'+n+' '+z.level+' · '+(z.free?'Free':'Members')+(z.book?' · '+(z.book==='All'?'All books':z.book):'')+'</small><h3>'+esc(z.name)+'</h3></div></div><div class="statusline">'+status+'</div><div class="cost">'+castingCost(z)+'</div><p>'+esc(z.effect)+'</p>'+(z.quests.length?'<div><strong>Quests</strong> · '+z.quests.map(questGate).join(' · ')+'</div>':'')+(z.extra?'<div class="extra">'+esc(z.extra)+'</div>':'')+'<div class="more">'+wiki(encodeURIComponent(z.name.replaceAll(' ','_')),'Wiki guide')+'</div>'
 detail.innerHTML=info+(locked?'<button id="unpin">Unpin ×</button>':'')
 if(open){
 $('#sheetInfo').innerHTML=info
 sheet.querySelector('[data-step="-1"]').disabled=!i
 sheet.querySelector('[data-step="1"]').disabled=i===rows.length-1
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
 }
 }
 const selected=rows.includes(pinned)?pinned:next||rows[0]
 show(selected,initial&&compact.matches&&selected===pinned)
 initial=false
 const active=container.children[rows.indexOf(selected)]
 container.scrollTop=Math.max(0,active.offsetTop-container.clientHeight/3)
 preview=show
 }
 const row=e=>rows[e.target.closest('button')?.dataset.row]
 container.onpointerover=e=>{if(e.pointerType==='mouse'&&!locked&&row(e)&&rows[chosen]!==row(e))preview(row(e))}
 container.onfocusin=e=>{if(row(e)&&e.target.matches(":focus-visible")){locked=false;preview(row(e))}}
 container.onclick=e=>{
 const z=row(e)
 if(!z)return
 const mobile=compact.matches||e.pointerType==='touch'
 locked=!mobile&&(!locked||pinned!==z)
 pinned=z
 preview(z,mobile)
 }
 function release(){locked=false;preview(rows[chosen])}
 detail.onclick=e=>{if(e.target.id==='unpin')release()}
 container.onkeydown=e=>{
 if(e.key==="Escape"&&rows.length){release();return}
 const btn=e.target.closest('button')
 if(!btn)return
 const columns=Math.round(container.clientWidth/btn.offsetWidth)
 const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns}[e.key]
 if(step){e.preventDefault();locked=false;const next=container.children[+btn.dataset.row+step];next?.focus()}
 }
 sheet.onclick=e=>{
 if(e.target===sheet||e.target.hasAttribute('data-dismiss'))sheet.close()
 if(e.target.dataset.step){pinned=rows[chosen+Number(e.target.dataset.step)];preview(pinned,true)}
 }
 sheet.onclose=()=>{if(pinned)container.children[rows.indexOf(pinned)]?.focus({preventScroll:true})}
 search.oninput=band.onchange=draw
 if(book)book.onchange=draw
 $('#skipTraining').onclick=e=>{e.preventDefault();e.stopPropagation();$('#methods').scrollIntoView()}
 return draw
}
function allQuests(){
 $('#title').textContent=document.title='Quest directory'
 $('#crumb').textContent='OLD SCHOOL RUNESCAPE   /   FREE & MEMBERS'
 $('#stats').textContent=questData.length+' quests   ·   357 quest points   ·   25 free-to-play'
 $('#find').placeholder='Search quests, skills or XP rewards…'
 $('#filters').innerHTML=anchor('quests','← Starter journal')+'<select id="access" aria-label="Quest access"><option value="">Free & members</option><option value="No">Free only</option><option value="Yes">Members only</option></select><select id="difficulty" aria-label="Quest difficulty"><option value="">All difficulties</option>'+[...new Set(questData.map(a=>a[1]))].map(t=>'<option>'+t+'</option>').join('')+'</select>'
 const id=location.hash.split('/')[2]
 function update(){
 const s=$('#find').value.trim().toLowerCase(),a=$('#access').value,d=$('#difficulty').value
 const matches=questData.filter(z=>(!a||z[3]===a)&&(!d||z[1]===d)&&z.join(' ').toLowerCase().includes(s))
 $('#page').innerHTML='<p>'+matches.length+(matches.length===1?' match':' matches')+' · Open a quest for its full requirements and walkthrough. XP shown excludes optional rewards.</p><div class="qindex">'+matches.map(([name,difficulty,length,members,qp,highest,reward])=>{
 let starter=q.find(x=>norm(x.name)===norm(name))
 return '<section class="qentry" id="quest-'+norm(name)+'"><small>'+(members==='Yes'?'Members':'Free')+' · '+difficulty+' · '+length+' · '+qp+' QP</small><h3>'+questGate(name)+'</h3>'+(highest!=='—'?'<div>Highest skill requirement · '+esc(highest)+'</div>':'')+(reward!=='—'?'<div>XP · '+esc(reward)+'</div>':'')+(starter?wiki(encodeURIComponent(name.replaceAll(' ','_')),'Wiki guide'):'')+'</section>'
 }).join('')+'</div>'
 }
 $('#access').onchange=$('#difficulty').onchange=$('#find').oninput=update
 update()
 if(id)requestAnimationFrame(()=>document.getElementById('quest-'+id)?.scrollIntoView({block:'center'}))
}

function questXP(n){
 const awards=questData.map(z=>[z[0],z[6].split(', ').find(r=>r.endsWith(' '+n)),z[3]]).filter(z=>z[1])
 return panel(n+' XP from quests','<details><summary>'+awards.length+' quest rewards</summary>'+awards.map(([name,amount,m])=>'<p>'+questGate(name)+'<br><small>'+amount+' XP · '+(m==='Yes'?'Members':'Free')+'</small></p>').join('')+'</details>')
}
