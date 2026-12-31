// Words, numbers and looks. Edit here to change difficulty, skills, astras and dialogue.
export const DIFFS=[
 {id:'kshatriya',name:'Kshatriya',text:'Hard. Arrows are picked up as you walk over them. Aim marks are shown.',hp:.8,dmg:.7,err:.085,react:1.25,time:1.35,sway:.6,eye:1.6,auto:1,ticks:1},
 {id:'maharathi',name:'Maharathi',text:'Very hard. Foes aim well and hit hard. Pick arrows with E.',hp:1,dmg:1,err:.05,react:1,time:1,sway:1,eye:1.2,auto:0,ticks:1},
 {id:'atimaharathi',name:'Atimaharathi',text:'Ultra hard. Tiny targets, short timers, no aim marks until you earn them.',hp:1.3,dmg:1.45,err:.028,react:.8,time:.8,sway:1.5,eye:1,auto:0,ticks:0}];
export const ASTRAS=[
 {id:'bana',name:'Bana',sub:'Arrow',cost:0,col:[1,1,1]},
 {id:'agni',name:'Agneya',sub:'Fire burst',cost:25,col:[6,1.8,.3],from:'Drona'},
 {id:'vayu',name:'Vayavya',sub:'Piercing wind',cost:20,col:[1.2,3,5],from:'Swayamvar'},
 {id:'aindra',name:'Aindra',sub:'Nine arrows',cost:35,col:[4,4,1.5],from:'Khandava'},
 {id:'pashu',name:'Pashupata',sub:'Great blast',cost:100,col:[5,1.5,6],from:'Mahadeva',cd:45}];
export const SKILLS=[
 {id:'sthira',name:'Sthira · Steady Hand',text:'The bow sways less.'},
 {id:'vega',name:'Vega · Swift Draw',text:'Draw the bow faster.'},
 {id:'tunir',name:'Tunir · Deep Quiver',text:'Carry 10 more arrows.'},
 {id:'kavach',name:'Kavach · Armour',text:'20 more Prana.'},
 {id:'prana',name:'Shvasa · Breath',text:'More breath for running and dodging.'},
 {id:'tapas',name:'Tapas · Inner Fire',text:'Tej returns faster. Focus lasts longer.'},
 {id:'lakshya',name:"Lakshya · Marksman's Eye",text:'1: aim marks. 2: foes on the map from far. 3: stronger head shots.'}];
// looks: skin, shirt (same as skin = bare chest), low = dhoti
const sk=['#c68e5e','#b97f52','#a86f45','#d09a6a'];
export const LOOKS={
 arjun:{adult:1,skin:'#c8905f',shirt:'#c8905f',low:'#f1ece0',hair:'#14100c',style:'boy'},
 krishna:{adult:1,skin:'#4a7fbd',shirt:'#4a7fbd',low:'#f2c230',hair:'#0d0d14',style:'boy',eye:'#1a1a2a'},
 drona:{adult:1,skin:'#c39064',shirt:'#f0eadc',low:'#f0eadc',full:1,hair:'#e6e2da',style:'boy'},
 king:{adult:1,skin:sk[1],shirt:'#7b1f3a',low:'#e8d9b0',full:1,hair:'#1a120e',style:'boy'},
 sword:{adult:1,skin:sk[1],shirt:'#5a2f22',low:'#2b2f4a',full:1,hair:'#15100c',style:'none'},
 archer:{adult:1,skin:sk[2],shirt:'#2f4a3a',low:'#3a2c22',full:1,hair:'#15100c',style:'none'},
 brute:{adult:1,skin:sk[2],shirt:sk[2],low:'#4a1616',hair:'#15100c',style:'boy'},
 rak:{adult:1,skin:'#3f5f52',shirt:'#3f5f52',low:'#241c2e',hair:'#0a0a0a',style:'boy',eye:'#c8102e'},
 kirata:{adult:1,skin:'#9a7450',shirt:'#9a7450',low:'#c98a2e',hair:'#1a1410',style:'boy'},
 jaya:{adult:1,skin:sk[0],shirt:'#31406e',low:'#8a8fa3',full:1,hair:'#15100c',style:'boy'},
 karna:{adult:1,skin:'#d3a26c',shirt:'#d9a52c',low:'#a3201a',hair:'#15100c',style:'boy'}};
export const FOES={
 sword:{name:'Kaurava swordsman',look:'sword',hp:60,spd:4.7,dmg:15,xp:20,s:1.45,kit:['helmet','sword','shield'],atk:[1.9,.45,1.1]},
 archer:{name:'Kaurava archer',look:'archer',hp:44,spd:3.7,dmg:12,xp:25,s:1.45,kit:['helmet','bow','quiver'],rng:[15,34],cd:[2.4,3.8]},
 brute:{name:'Mace warrior',look:'brute',hp:175,spd:3.3,dmg:30,xp:60,s:1.85,kit:['mace'],atk:[2.6,.85,1.7]},
 rath:{name:'Chariot archer',look:'archer',hp:105,spd:10.5,dmg:13,xp:70,s:1.45,kit:['helmet','bow','quiver'],rng:[0,60],cd:[1.7,2.6]},
 rak:{name:'Rakshasa',look:'rak',hp:240,spd:4.3,dmg:25,xp:90,s:2.2,kit:['horns','mace'],atk:[3.3,.65,1.5]},
 kirata:{name:'Kirata, the hunter',look:'kirata',hp:900,spd:5,dmg:16,xp:400,s:1.6,kit:['bow','quiver','hide'],rng:[10,26],cd:[1.1,1.7],boss:1},
 jaya:{name:'Jayadratha',look:'jaya',hp:260,spd:3.4,dmg:14,xp:500,s:1.5,kit:['crown','sword','shield'],atk:[1.9,.5,1.2],boss:1},
 karna:{name:'Karna',look:'karna',hp:1300,spd:5.2,dmg:17,xp:1000,s:1.55,kit:['crown','bow','quiver'],rng:[14,30],cd:[1.5,2.2],boss:1}};
export const TALK={
 intro:['Krishna','Partha, the war drums can wait. A warrior is made before the war. Walk this land freely. Six trials wait for you, and each will give you something no one can take away.',
  'Your quiver is not endless. Every arrow you shoot stays where it lands. Walk to it and pick it up. A wise archer wastes nothing.',
  'Go west to the Gurukul first. Acharya Drona is waiting under the tall tree.'],
 hint:['Go west to the Gurukul. Drona has a test for you.','North of the Gurukul, King Drupada has raised a fish on a wheel. Only its reflection may guide your arrow.','East, in the Khandava forest, Agni asks for a guardian. Carry every arrow you can.','Climb Indrakila in the north-east. Pray, and be ready for a hunter who is more than he seems.','The fourteenth day. Jayadratha must fall before the sun sets. Blow the conch at the south of Kurukshetra.','The seventeenth day. Karna waits at the heart of Kurukshetra. I will be with you.','All six trials are done. The Chakravyuh pillar on Kurukshetra never runs out of foes, if you still wish to test yourself.'],
 drona1:['Drona','Arjun. On that post sits a wooden bird. Before you lift the bow, tell me what you see.'],
 dronaWrong:['Drona','Then you are not ready. An archer who sees everything hits nothing. Ask me again when your mind is still.'],
 dronaRight:['Drona','Good. Three marks, one after the other. The straw mark. Then the eye of the bird. Then the eye again, while the wind plays with it. Stay on the stone. Shoot.'],
 dronaWin:['Drona','You saw only the eye. I give you the Agneyastra. Fire obeys the one who is calm. Use it when many stand together.'],
 drupada:['King Drupada','Above this pool a golden fish turns over a spinning wheel. Look only at its reflection in the oil. Strike its eye, and the hall will remember your name. You have five arrows.'],
 drupadaWin:['King Drupada','Through the wheel, by the reflection alone! Take the Vayavyastra, the arrow of the wind. It passes through shield and armour alike.'],
 agni:['Agni','I am the fire of this altar. Rakshasas of the forest come to put me out. Guard me, archer. There is no quiver stand here. What you shoot, you must pick up again.'],
 agniWin:['Agni','The forest is quiet. Take the Aindrastra: one pull of the string, nine arrows. And take a deeper quiver.'],
 shiva:['Arjun','Mahadeva, I have come for the Pashupatastra. I will not leave this peak without it.'],
 kirata1:['Kirata','That boar was mine, little prince. You want to argue? Then shoot. Let us see what the great archer is worth.'],
 kirata2:['Kirata','Your arrows are gone. I swallowed them like rain on the sea. What will you do now, archer?'],
 kirata3:['Krishna','No arrow can win here, Partha. Look at the garland on his neck. Go to the linga and bow your head.'],
 shivaWin:['Mahadeva','You fought me with arrows, then with your bow, then with your bare will. And at the end you bowed. That is the warrior I was looking for. The Pashupatastra is yours. Use it only when nothing else will do.'],
 jaya:['Krishna','Jayadratha hides behind three walls of soldiers at the far north of the field. You gave your word: before the sun sets. Do not fight every man. Break through.'],
 jayaWin:['Krishna','The sun is still above the hills, and your word is kept.'],
 karna:['Karna','So we meet at last, Arjun. No teachers, no kings, no rules of the hall. Only two bows.'],
 karna2:['Krishna','He is calling the Nagastra. When I shout, move!'],
 karna3:['Krishna','His wheel is stuck in the earth. Draw fully, Partha. One true arrow.'],
 karnaWin:['Krishna','It is done. Remember him with respect: he was the son of the Sun, and he gave away his armour when a beggar asked. You have walked the whole road, Partha. Dharma stands.']};
