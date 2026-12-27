const swordTiers=[
[1,'Iron sword','#a8a39c',108],
[5,'Steel sword','#e0e5e9',118],
[10,'Black sword','#4e495c',128],
[20,'Mithril sword','#5665ba',133],
[30,'Adamant sword','#649060',136],
[40,'Rune sword','#25cae0',142],
[50,'Granite longsword','#bc9082',166,'strength',50],
[50,'Leaf-bladed sword','#a7d750',157,'slayer',55],
[60,'Dragon sword','#f1281f',152],
[70,'Saradomin sword','#f9fcff',194],
[75,'Armadyl godsword','#edcc88',202],
[80,'Blade of Saeldor','#69cbff',176]]
function bestSword(a){
 const levels=a.levels||{}
 return swordTiers.findLast(([lv,n,c,l,skill,min])=>lv<=levels.attack?.level&&(!skill||levels[skill]?.level>=min)&&(!a.free||lv<=40))
}
function heldBlade(s){
 if(!s)return ''
 const [lv,n,c,l]=s,w=lv>=70?22:lv>=50?17:13
 const special=lv>=70||lv===60,guard=lv===80?'#206f9c':lv===60?'#961714':'#d7a338'
 const points=lv===80?'0,-14 32,-22 49,-11 125,-16 176,0 127,13 53,12 32,21 0,14':lv===75?'0,-19 46,-31 38,-17 154,-17 202,0 154,17 38,17 46,31 0,19':lv===60?'0,-17 60,-17 72,-28 130,-14 152,0 131,14 72,26 59,16 0,17':'0,-'+w+' '+(l-32)+',-'+w+' '+l+',0 '+(l-32)+','+w+' 0,'+w
 return '<svg class="blade" aria-hidden="true" viewBox="0 0 384 512"><g transform="translate(186 310) rotate(34)"><polygon stroke="#251c17" stroke-width="5" fill="'+c+'" points="'+points+'"/><path d="M3 0H'+l+'l-39 '+w+'H3Z" fill="#14152a" opacity=".37"/><path d="M9 -'+(w-3)+'H'+(l-33)+'L'+(l-7)+' 0L'+(l-38)+' -4H9Z" fill="white" opacity=".6"/><path d="'+(special?'M-8 -14L13 -42L34 -43L12 -14V14L34 43L13 42L-8 14Z':'M-6 -26H7V26H-6Z')+'" fill="'+guard+'" stroke="#422b18" stroke-width="4"/>'+(special?'<path fill="'+(lv===70?'#137cd1':c)+'" d="M-8 0L6 -11L19 0L6 11Z"/>':'')+'</g></svg>'
}
const regionMap={'Lumbridge':0,'Varrock':1,'Falador':2,'Draynor':3,'Port Sarim':4,'Al Kharid':5,'Wizards’ Tower':6,'Ice Mountain':7,'Goblin Village':8,'Rimmington':2}
function journeyQuest(a){
 return snapshot(a).next
}
function focusQuest(id){
 if(progress[id]!==1)return
 const a=profile();a.focus=id;localStorage[profileKey()]=JSON.stringify(a)
}
const skillRows='Attack Hitpoints Mining Strength Agility Smithing Defence Herblore Fishing Ranged Thieving Cooking Prayer Crafting Firemaking Magic Fletching Woodcutting Runecraft Slayer Farming Construction Hunter Sailing'.split(' ')
const shortNames={Construction:'Constr.',Woodcutting:'Woodcut.',Firemaking:'Firemak.',Runecraft:'Runecraft'}
function skillGrid(a){
 return '<div class=skillbook>'+skillRows.map(n=>{
 const level=a.levels?.[norm(n)]?.level
 return '<a href="#skills/'+n+'" title="'+n+' · '+(level||'No level synced')+'" aria-label="'+n+' '+(level||'unavailable')+' training guide"><span class=insignia>'+glyph(n)+'</span><span>'+(shortNames[n]||n)+'</span><b>'+(level||'—')+'</b></a>'
 }).join('')+'</div>'
}
function glyph(n){
 const g={
 Attack:['d5e0e4','M17 1h2v5L9 15l-4-4z M4 8l8 8-2 2-3-3-4 4-2-2 4-4-3-3z'],
 Hitpoints:['e64e42','M2 5l3-3h3l2 3 2-3h4l3 3v5l-9 9-8-9z'],
 Mining:['bcc7cd','M1 6l6-4 6 1 4 4 2 6-7-6L4 19l-3-2L10 6z'],
 Strength:['f0b575','M1 15l4-9 3-4 5 1v4H8v5l5-3 5 2 1 5-6 3H5z'],
 Agility:['e4e6cc','M11 1h4v4h-4z M5 6l7-1 4 4h3v2h-5l-2-2-2 3 4 2-1 5h-3l1-4-4-1-5 4-1-3 5-4 2-3H5l-2 3-2-1z'],
 Smithing:['b7b6ac','M1 4h18l-2 5-5 1v4l4 2v2H4v-2l4-2v-4L3 8z'],
 Defence:['87a4da','M2 3l8-2 8 2v7l-3 5-5 4-5-4-3-5z M9 5v8h2V5z'],
 Herblore:['9cd058','M7 2h6v2h-1v5l6 7-2 2H4l-2-2 6-7V4H7z'],
 Fishing:['7fbad8','M1 10l5-5h6l3 3 4-4v12l-4-4-4 3H6z M6 8H4v2h2z'],
 Ranged:['90be66','M1 2l8 1 7 5 3 10H16l-3-9-5-4-7-1z M18 2l-1 6-2-2L3 18l-2-2L13 4l-1-2z'],
 Thieving:['b593cf','M1 6l8 1 10-1-1 7-5 2-3-3-3 3-5-2z M4 9v2h3V9z M13 9v2h3V9z'],
 Cooking:['e9e3ce','M5 11Q-2 8 3 4l4 1Q10-2 14 5q7-1 4 5l-3 1v6H5z'],
 Prayer:['ffe478','M9 0l3 7 8 2-8 3-2 8-3-8-7-3 7-2z'],
 Crafting:['d9b088','M1 7l7-6 11 9-7 8z M11 7l5-5 2 2-5 5z M1 17l7-7 2 2-7 7z'],
 Firemaking:['ff8035','M9 1l5 8 2-4 2 8-3 5H5l-3-6 4-6v4z'],
 Magic:['859bff','M1 16l5-4L11 1l6 4-4 1 2 6 4 4-9 3z'],
 Fletching:['b1cc86','M1 17L13 5l1-4h5v5l-5 1L4 18H1z M1 12l5 1 1 6H2z'],
 Woodcutting:['c2c7ba','M3 17L13 1l3 2L6 19z M8 3l6 1 5 5-3 5-7-6z'],
 Runecraft:['e6e1d3','M2 5l8-4 8 5-1 9-8 4-8-6z M5 11l5-6 5 6-5 4z'],
 Slayer:['e7dec4','M2 6l4-4h8l4 4v7l-4 1v4H6v-4l-4-1z M5 8v4h3V8z M12 8v4h3V8z'],
 Farming:['8dc75f','M9 19v-8L2 8 1 2l7 2 2 5 3-6 6-1-1 7-6 3-1 7z'],
 Construction:['cda170','M1 9l8-8h5l5 6-3 3-3-2L5 19l-3-3 8-10-6 5z'],
 Hunter:['c69262','M5 14l4-5h3l4 5v4H5z M1 6h3v5H1z M6 2h3v5H6z M11 2h3v5h-3z M16 6h3v5h-3z'],
 Sailing:['e7dcc1','M9 1h2v12H2z M13 4l5 9h-5z M1 14h18l-4 5H5z']
 }[n]
 return '<svg viewBox="0 0 20 20" aria-hidden="true"><path fill-rule="evenodd" fill="#'+g[0]+'" stroke="#221c17" stroke-width=".8" d="'+g[1]+'"/></svg>'
}
