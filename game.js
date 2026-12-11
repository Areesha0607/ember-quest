const W=800,H=500,cv=document.getElementById("c"),ctx=cv.getContext("2d");
const off=document.createElement("canvas");off.width=W;off.height=H;const octx=off.getContext("2d");
const LV=[
{t:"The Hollow Gate",bg:"#2a2140",ic:"#ffd36e",q:"Relight the lanterns",n:3,sh:2,sp:45,st:0,
 s:"You slip past the gatekeeper, but the road beyond is black. Wren, the ember fox at your heels, nudges your hand. “The roadside lanterns have all gone out,” it says. “Light three and the gate ahead will open. Stay out of the shadows’ reach.”"},
{t:"The Whispering Marsh",bg:"#17302f",ic:"#8cf0d8",q:"Gather glowing reeds",n:4,sh:3,sp:58,st:0,
 s:"The marsh swallows the road. Pale lights whisper your name from every reed. Marlow the heron stalks beside you. “Collect four glowing reeds,” it says. “Their light is real. The shadows here are faster than at the gate, so keep moving.”"},
{t:"The Clockwork Library",bg:"#33283f",ic:"#f4b6ff",q:"Recover the lost pages",n:5,sh:4,sp:72,st:0,
 s:"Shelves tick and slide around you. The story of the Last Lantern was torn apart long ago, and its pages are scattered among the stacks. Quill the moth flutters ahead. “Five pages,” it whispers. “The shadows here are quick. Don’t stand still.”"},
{t:"The Storm Stair",bg:"#1d2744",ic:"#ffe27a",q:"Catch the storm sparks",n:5,sh:4,sp:84,st:1.9,
 s:"The stair climbs into a storm that has never ended. Sable the hawk circles overhead and screams a warning. Lightning will strike wherever you stand, and a bright ring marks the spot before it hits. “Catch five sparks,” says Sable. “Move before the ring closes!”"},
{t:"The Hollow Queen",bg:"#2a1426",ic:"#ff9a7a",q:"Relight the throne lanterns",n:6,sh:5,sp:96,st:1.15,
 s:"The summit. The Hollow Queen’s throne glows faintly at the far end of the hall, ringed by six dead lanterns. Light them all and Aldessa, the first lamplighter, will remember who she was. Shadows swarm and lightning falls. This is the last stretch of the road."}
];
const keys={};let joy={on:false,ox:0,oy:0,dx:0,dy:0};
let G={state:"title",lvl:0,p:null,items:[],sh:[],strikes:[],got:0,hp:3,inv:0,light:110,t:0,sk:0,flash:0};
const ov=document.getElementById("ov"),ot=document.getElementById("ot"),op=document.getElementById("op"),ob=document.getElementById("ob");
let obCb=null;
function show(t,p,b,cb){ot.textContent=t;op.textContent=p;ob.textContent=b;obCb=cb;ov.classList.remove("hide");ob.focus({preventScroll:true});}
ob.onclick=()=>{if(obCb){ov.classList.add("hide");const f=obCb;obCb=null;f();}};
const exitPos=i=>i===4?{x:W/2,y:48,r:40}:{x:W-30,y:H/2,r:42};
const rnd=(a,b)=>a+Math.random()*(b-a);
function startLevel(i){
  const L=LV[i];G.lvl=i;G.hp=3;G.inv=0;G.got=0;G.light=110;G.strikes=[];G.sk=L.st;G.flash=0;
  G.p=i===4?{x:W/2,y:H-50,r:10}:{x:50,y:H/2,r:10};
  const ex=exitPos(i);G.items=[];
  while(G.items.length<L.n){
    const x=rnd(100,W-100),y=rnd(60,H-60);
    if(Math.hypot(x-G.p.x,y-G.p.y)<130||Math.hypot(x-ex.x,y-ex.y)<110)continue;
    if(G.items.some(o=>Math.hypot(o.x-x,o.y-y)<110))continue;
    G.items.push({x,y});}
  G.sh=[];
  for(let k=0;k<L.sh;k++){let x,y;do{x=rnd(30,W-30);y=rnd(30,H-30);}while(Math.hypot(x-G.p.x,y-G.p.y)<300);G.sh.push({x,y,id:k});}
  G.state="play";
}
function briefing(i){G.state="story";show("Level "+(i+1)+": "+LV[i].t,LV[i].s+"\n\nQuest: "+LV[i].q+" ("+LV[i].n+")","Begin",()=>startLevel(i));op.style.whiteSpace="pre-line";}
function title(){G.state="title";show("The Ember Road","One spark is left in all of Emberlow. Carry it up the mountain, help the creatures you meet, and relight the Last Lantern. Five levels, and every one is harder than the last.","Start the journey",()=>briefing(0));}
function win(){G.state="end";show("Dawn over Emberlow","The throne lanterns flare one by one. Aldessa lifts her head and says her own name aloud. Far below, the Last Lantern catches, and every window in the valley lights up. You didn’t just carry a spark. You brought the whole road back to life.","Walk the road again",()=>briefing(0));}
function die(){G.state="dead";show("The shadows caught you","Your lantern gutters, then glows again. Take a breath and try this level once more.","Try again",()=>startLevel(G.lvl));}

addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true;if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(e.key.toLowerCase()))e.preventDefault();
  if((e.key===" "||e.key==="Enter")&&!ov.classList.contains("hide")&&document.activeElement!==ob)ob.click();});
addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
function tp(t){return{x:t.clientX,y:t.clientY}}
cv.addEventListener("touchstart",e=>{e.preventDefault();const t=tp(e.touches[0]);joy={on:true,ox:t.x,oy:t.y,dx:0,dy:0};},{passive:false});
cv.addEventListener("touchmove",e=>{e.preventDefault();if(!joy.on)return;const t=tp(e.touches[0]);let dx=t.x-joy.ox,dy=t.y-joy.oy;const d=Math.hypot(dx,dy);
  if(d>50){joy.ox+=dx*(d-50)/d;joy.oy+=dy*(d-50)/d;dx=t.x-joy.ox;dy=t.y-joy.oy;}
  joy.dx=d>8?dx/50:0;joy.dy=d>8?dy/50:0;},{passive:false});
cv.addEventListener("touchend",()=>{joy.on=false;joy.dx=joy.dy=0;});

function update(dt){
  const L=LV[G.lvl],p=G.p;G.t+=dt;
  let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy.dx;
  let dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+joy.dy;
  const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m;}
  p.x=Math.max(p.r,Math.min(W-p.r,p.x+dx*170*dt));p.y=Math.max(p.r,Math.min(H-p.r,p.y+dy*170*dt));
  if(G.inv>0)G.inv-=dt;
  for(const s of G.sh){
    const a=Math.atan2(p.y-s.y,p.x-s.x)+Math.sin(G.t*1.5+s.id*2)*0.6,sp=L.sp;
    s.x+=Math.cos(a)*sp*dt;s.y+=Math.sin(a)*sp*dt;
    if(G.inv<=0&&Math.hypot(s.x-p.x,s.y-p.y)<p.r+13)hurt();
  }
  for(let i=G.items.length-1;i>=0;i--){const o=G.items[i];
    if(Math.hypot(o.x-p.x,o.y-p.y)<20){G.items.splice(i,1);G.got++;G.light+=10;}}
  if(L.st){G.sk-=dt;if(G.sk<=0){G.sk=L.st*rnd(.8,1.1);G.strikes.push({x:Math.max(40,Math.min(W-40,p.x+rnd(-70,70))),y:Math.max(40,Math.min(H-40,p.y+rnd(-70,70))),t:0});}
    for(let i=G.strikes.length-1;i>=0;i--){const s=G.strikes[i];s.t+=dt;
      if(s.t>0.9&&!s.hit){s.hit=1;G.flash=.15;if(G.inv<=0&&Math.hypot(s.x-p.x,s.y-p.y)<44)hurt();}
      if(s.t>1.15)G.strikes.splice(i,1);}}
  if(G.flash>0)G.flash-=dt;
  const ex=exitPos(G.lvl);
  if(G.got>=L.n&&Math.hypot(ex.x-p.x,ex.y-p.y)<ex.r){if(G.lvl===4)win();else briefing(G.lvl+1);}
}
function hurt(){G.hp--;G.inv=1.4;if(G.hp<=0)die();}

function draw(){
  const L=LV[G.lvl],p=G.p,ex=exitPos(G.lvl),open=G.got>=L.n;
  ctx.fillStyle=L.bg;ctx.fillRect(0,0,W,H);
  ctx.fillStyle="rgba(255,255,255,.05)";
  for(let i=0;i<70;i++){const x=(i*137.5)%W,y=(i*89.3+i*i*7)%H;ctx.fillRect(x,y,3,3);}
  // exit
  ctx.fillStyle=open?"#fff3c4":"#3a2f52";ctx.beginPath();ctx.arc(ex.x,ex.y,ex.r*.7,0,7);ctx.fill();
  for(const s of G.sh){ctx.fillStyle="#0b0614";ctx.beginPath();ctx.arc(s.x,s.y,13,0,7);ctx.fill();}
  // player
  const blink=G.inv>0&&Math.floor(G.inv*10)%2===0;
  if(!blink){ctx.fillStyle="#ffd36e";ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill();ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(p.x,p.y,4,0,7);ctx.fill();}
  // darkness with light cutouts
  octx.globalCompositeOperation="source-over";octx.clearRect(0,0,W,H);octx.fillStyle="rgba(6,3,14,.93)";octx.fillRect(0,0,W,H);
  octx.globalCompositeOperation="destination-out";
  const lit=(x,y,r)=>{const g=octx.createRadialGradient(x,y,r*.15,x,y,r);g.addColorStop(0,"rgba(0,0,0,1)");g.addColorStop(1,"rgba(0,0,0,0)");octx.fillStyle=g;octx.beginPath();octx.arc(x,y,r,0,7);octx.fill();};
  lit(p.x,p.y,G.light);if(open)lit(ex.x,ex.y,90);
  ctx.drawImage(off,0,0);
  // always-visible things
  for(const o of G.items){const pulse=3*Math.sin(G.t*4+o.x);ctx.fillStyle=L.ic;ctx.save();ctx.translate(o.x,o.y);ctx.rotate(Math.PI/4);ctx.fillRect(-7-pulse/2,-7-pulse/2,14+pulse,14+pulse);ctx.restore();}
  ctx.fillStyle="#ff5a5a";for(const s of G.sh){ctx.fillRect(s.x-6,s.y-3,3,3);ctx.fillRect(s.x+3,s.y-3,3,3);}
  for(const s of G.strikes){const k=Math.min(1,s.t/.9);ctx.strokeStyle=s.hit?"#fff":"#ffe27a";ctx.lineWidth=3;ctx.globalAlpha=s.hit?.8:.9;
    ctx.beginPath();ctx.arc(s.x,s.y,44,0,7);ctx.stroke();ctx.beginPath();ctx.arc(s.x,s.y,44*k,0,7);ctx.stroke();ctx.globalAlpha=1;
    if(s.hit){ctx.fillStyle="rgba(255,255,255,.55)";ctx.beginPath();ctx.arc(s.x,s.y,44,0,7);ctx.fill();}}
  if(joy.on){const r=cv.getBoundingClientRect(),sx=W/r.width;ctx.strokeStyle="rgba(255,255,255,.35)";ctx.lineWidth=3;ctx.beginPath();ctx.arc((joy.ox-r.left)*sx,(joy.oy-r.top)*sx,40,0,7);ctx.stroke();}
  document.getElementById("hl").innerHTML="<b>Level "+(G.lvl+1)+"</b> "+L.t;
  document.getElementById("hq").textContent=L.q+": "+G.got+" / "+L.n+(open?" - go to the glowing gate":"");
  document.getElementById("hh").textContent="♥".repeat(Math.max(0,G.hp))+"♡".repeat(Math.max(0,3-G.hp));
}
let last=0;
function loop(ts){const dt=Math.min(.05,(ts-last)/1000||0);last=ts;if(G.state==="play")update(dt);if(G.p)draw();requestAnimationFrame(loop);}
G.p={x:50,y:H/2,r:10};title();requestAnimationFrame(loop);