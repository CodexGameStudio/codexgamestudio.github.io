const c=$('view').getContext('2d'),bg=document.createElement('canvas');bg.width=480;bg.height=270;
let g=bg.getContext('2d');
const ink='#100f20',cream='#ffe4ae',fire='#ff4431';
function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))}
function line(x,y,X,Y,w,col){
 let steps=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)));
 for(let i=0;i<=steps;i++)rect(x+(X-x)*i/steps,y+(Y-y)*i/steps,w,w,col)
}
function disk(x,y,r,col){for(let i=-r;i<=r;i++){let a=Math.sqrt(r*r-i*i);rect(x-a,y+i,2*a+1,1,col)}}
function gradient(y,h,p){
 let a=g.createLinearGradient(0,y,0,y+h);p.forEach((v,i)=>a.addColorStop(i/(p.length-1),v));rect(0,y,480,h,a)
}
gradient(0,209,['#240e29','#8a163c','#ec4836','#ff9261','#ffda8d']);
for(let i=0;i<340;i++)rect(rand()*480,rand()*135,1,1,'#ffb57988');
for(let i=8;i>0;i--)disk(294,95,57+i*7,'#ff671610');
disk(294,95,59,'#ff9e53');disk(294,95,57,'#ffdf8c');
for(let i=0;i<65;i++){
 let x=rand()*480,y=rand()*130;
 if(Math.abs(x-294)<46)continue;
 rect(x-40,y,rand()*85,1,'#ff9e6144');rect(x-28,y-2,rand()*39,2,'#ff986033')
}
for(let j=0;j<3;j++){
 let noise=0;
 for(let i=0;i<480;i++){
 noise=noise*.96+rand()*3-1.5;
 const y=128+20*j+noise+12*Math.sin(i/34+j*4)+6*Math.sin(i/12)-Math.abs(260-i)*.13;
 rect(i,y,1,210-y,['#bc3945','#84243e','#511937'][j])
 }
}
function shrine(x,y,size){
 const col='#581937';
 for(let j=0;j<4;j++){
 let w=size*(1-j*.12);
 rect(x-w*.51,y-11,w,14,col);
 for(let i=-w;i<=w;i++)rect(x+i,y-19+Math.sqrt(Math.abs(i)/w)*8-(Math.abs(i)/w)**9*4,1,5,col);
 for(let i=-1;i<=1;i++)rect(x+i*w*.27,y-7,2,3,'#ff9b55');
 y-=13
 }
 line(x,y-17,x,y,1,col)
}
shrine(370,146,27);
for(let i=0;i<550;i++){
 let x=rand()*480,h=rand()*18,y=189+6*Math.sin(x/42)-Math.abs(x-250)*.08;
 rect(x,y-h,1,h+40,'#341532');for(let j=3;j<h;j+=3)rect(x-j*.19,y-h+j,j*.4,3,'#341532')
}
for(let i=0;i<50;i++)rect(rand()*480,160+rand()*43,rand()*110,1,'#ff90501c');
function torii(x,y,w){
 for(let s of [-1,1]){
 let a=x+s*w*.63;rect(a-4,y,9,132,ink);rect(a+3,y,2,132,'#a22c2c');
 rect(a-7,y+83,15,38,ink);rect(a-8,y-5,17,6,ink)
 }
 rect(x-w,y+11,w*2,5,ink);rect(x-5,y-5,10,18,ink);
 for(let i=-w;i<=w;i++){
 let h=(i/w)**6*10;rect(x+i,y-10-h,1,8,ink);rect(x+i,y-2-h,1,2,'#9d2b32')
 }
 for(let i=-35;i<=35;i++)rect(x+i,y+25-i*i*.007,1,2,ink);
 for(let i=-24;i<=24;i+=12)rect(x+i,y+25-i*i*.007,2,5,cream)
}
torii(92,96,70);
function branch(x,y,a,len,w){
 let X=x+Math.cos(a)*len,Y=y+Math.sin(a)*len;
 line(x,y,X,Y,w,ink);
 if(w>1){branch(X,Y,a-.29-rand()*.36,len*.78,Math.floor(w*.66));branch(X,Y,a+.28+rand()*.45,len*.75,Math.floor(w*.61))}
 else for(let i=0;i<60;i++)rect(X+rand()*48-24,Y+rand()*19-10,rand()*6+1,rand()*4+1,['#260e22','#530d25','#97142b','#da2429'][i%4])
}
branch(474,204,-1.87,84,23);branch(443,108,-2.36,47,10);branch(6,207,-1.62,113,15);
for(let i=0;i<480;i++){
 const h=rand()**4*(6+40*(Math.abs(i-240)/240)**6);line(i,209,i+h*.32,209-h,1,ink)
}
rect(0,208,480,62,ink);
for(let i=0;i<480;i+=24){rect(i,208,23,2,'#a64536');rect(i,210,23,6,'#4c2331');rect(i,216,23,1,'#291329')}
for(let i=0;i<290;i++)rect(rand()*480,210+rand()*28,rand()*9,1,'#fa6c371f');
for(let x of [39,436]){
 rect(x-2,163,4,47,ink);rect(x-9,163,18,20,ink);rect(x-6,165,12,15,'#ff522c');rect(x-4,166,8,12,cream);
 rect(x-12,162,24,3,ink);rect(x-7,159,14,4,ink);rect(x-9,171,18,1,ink)
}
g=c;
let hero,foe,phase,timer,guard,attack,cool,parryCD,particles,shake;
let chain,windowLeft,freeze,dash,dashCD,dir,queued,round,follow,trail,invincible;
function reset(){
 hero={x:165,hp:12,s:1,y:0,vy:0,hit:0};foe={x:315,hp:12,s:-1,y:0,vy:0,hit:0};
 phase='hunt';timer=.12;particles=[];trail=[];follow=false;
 guard=attack=cool=parryCD=shake=chain=windowLeft=freeze=dash=dashCD=queued=round=invincible=0;
}
function burst(x,col){
 shake=.13;for(let i=0;i<34;i++)particles.push({x,y:183,vx:rand()*360-180,vy:60-rand()*230,life:.1+rand()*.24,col:i%3?col:cream});
}
function change(p,t){phase=p;timer=t}
function hurt(who,damage){
 who.hp=Math.max(0,who.hp-damage);who.hit=.15;
 burst(who.x,who===hero?'#db91ff':fire);freeze=damage>1?.075:.04;fx(210,.16,32);
 if(!who.hp)panel(who===hero?'loss':'win',who===hero?'Dash through a swing or parry on gold.':'The pass is yours.')
}
function advance(dx){hero.x=Math.min(foe.x-26,Math.max(26,hero.x+dx))}
function action(k){
 if(hero.hit>0)return;
 if(k==='l'&&dashCD<=0){
   dash=.135;invincible=.21;dashCD=.62;dir=axis()||1;guard=0;fx(370,.15,44);return
 }
 if((k==='w'||k==='arrowup')&&hero.y===0){hero.vy=365;fx(120,.15,500);return}
 if(k==='k'&&parryCD<=0&&attack<=.07){guard=.26;parryCD=.5;queued=0;fx(800,.1,370);return}
 if(k!=='j'||guard>0)return;
 if(cool>0||freeze>0){queued=.22;return}
 queued=0;
 const counter=phase==='stun',air=hero.y>9;
 chain=windowLeft>0&&chain<3?chain+1:1;
 const heavy=chain===3||air;
 attack=.17;cool=heavy?.39:.175;windowLeft=heavy?0:.42;
 advance(heavy?24:14);fx(heavy?660:480,.14,60);
 if(air)hero.vy=-440;
 if(foe.x-hero.x>(heavy?66:55))return;
 // The oni commits to a final swing after being launched.
 if(phase==='wind'&&follow){burst(foe.x-14,'#cc85ff');show('ARMORED');return}
 hurt(foe,counter?3:heavy?2:1);
 if(mode!=='play')return;
 foe.x=Math.min(452,foe.x+(heavy?48:9));
 if(heavy){foe.vy=205;change('down',.36);show(air?'DIVING CUT':'3 HIT  /  FINISHER')}
 else{change('hit',.26);show(counter?'COUNTER  +3':chain+' HIT')}
}
function update(dt){
 if(freeze>0){freeze-=dt;return}
 attack-=dt;guard-=dt;cool-=dt;timer-=dt;parryCD-=dt;windowLeft-=dt;dash-=dt;dashCD-=dt;invincible-=dt;
 for(const f of [hero,foe]){
   f.hit-=dt;f.vy-=1000*dt;f.y=Math.max(0,f.y+f.vy*dt);if(!f.y)f.vy=0
 }
 if(hero.hit<=0)advance((dash>0?dir*485:axis()*164)*dt);
 if(queued>0&&cool<=0){queued=0;action('j');if(mode!=='play'||freeze>0)return}
 queued-=dt;
 const dist=foe.x-hero.x;
 if(phase==='hunt'&&timer<=0){
   if(dist>58)foe.x-=191*dt;
   else{follow=false;round++;change('wind',round%2?.39:.31)}
 }else if(phase==='wind'&&timer<=0){
   foe.x=Math.max(hero.x+26,foe.x-21);
   if(dist<81&&invincible<=0&&hero.y<31){
     if(guard>0){guard=cool=0;windowLeft=0;change('stun',.7);fx(950,.25,1750);burst(hero.x+24,cream);show('PARRY  /  J TO COUNTER');return}
     hurt(hero,follow?2:1);advance(-17);windowLeft=queued=attack=0;
   }else show('EVADE');
   change('swing',.16)
 }else if(phase==='swing'&&timer<=0){
   if(!follow&&round%2){follow=true;change('wind',.29)}
   else change('recover',.28)
 }else if(phase==='down'&&timer<=0){
   foe.x=Math.max(hero.x+26,foe.x-33);follow=true;change('wind',.42)
 }else if(phase!=='hunt'&&timer<=0)change('hunt',0)
}
function fighter(f){
 const player=f===hero,red=player?'#ef3826':'#9c69cc',light=player?'#ff9c49':'#e4b4ff',slash=player?attack>0:phase==='swing';
 const wind=!player&&phase==='wind',stun=!player&&phase==='stun',block=player&&guard>0;
 g.save();g.translate(Math.round(f.x),208-Math.round(f.y));g.scale(f.s,1);
 if(f.hit>0)g.rotate(-.26);
 else if(player&&dash>0)g.rotate(.37);
 else if(slash)g.rotate(.12);
 else if(wind)g.rotate(-.16);
 const step=mode==='play'&&(player?axis():phase==='hunt'&&timer<0)?Math.sin(time*29)*6:0;
 for(let s of [-1,1]){
 line(-2,-17,s*(10+step),-5,6,ink);rect(s*(10+step)-1,-4,10,4,ink);
 line(s*3,-17,s*9,-9,2,'#703044')
 }
 g.translate(slash?6:0,stun?6:Math.round(Math.sin(time*4)*1.2));
 for(let i=0;i<34;i++)rect(-7-i,-34+Math.sin(i*.22-time*6)*i*.11-i*.08,2,5-i*.12,red);
 rect(-8,-33,18,20,ink);rect(-11,-26,22,8,'#302139');
 for(let i=0;i<4;i++){rect(-10-i,-17+i*2,22+2*i,3,ink);rect(-10-i,-17+i*2,6,1,red)}
 rect(-9,-20,20,3,red);rect(-8,-40,17,11,ink);rect(3,-37,6,2,cream);
 rect(-10,-33,20,4,red);rect(6,-33,5,2,light);
 if(player){
 for(let i=0;i<10;i++)rect(-2-i*1.8,-50+i,i*3.6+4,2,i<8?'#38202b':ink);
 line(0,-50,19,-41,1,light);rect(-18,-41,40,1,'#e37834')
 }else{
 rect(-11,-45,21,8,ink);rect(-14,-39,27,2,ink);
 for(let s of [-1,1]){line(s*5,-41,s*12,-48,3,light);line(s*12,-48,s*12,-52,2,light)}
 }
 const sweep=(player?attack:timer)/.17;
 const angle=(sweep*2.4-1.08)*(player&&chain===2?1:-1);
 const tip=slash?[12+50*Math.cos(angle),-23+40*Math.sin(angle)]:wind?[-15,-62]:block?[14,-60]:stun?[34,-2]:[42,-38],h=wind?-3:12,y=wind?-34:-22;
 line(0,-28,h,y,5,ink);rect(h-1,y-2,5,6,light);
 line(h,y,...tip,2,'#a6cbda');line(h,y-1,tip[0],tip[1]-1,1,wind?'#ffbd51':'white');
 if(slash)for(let i=0;i<90;i++){
   const a=angle-i*.019*(player&&chain===2?-1:1);
   const x=10+50*Math.cos(a),y=-23+40*Math.sin(a);
   rect(x,y,2,1+5*(1-i/90),player?fire:'#ba60ff');rect(x,y,2,2,cream)
 }
 if(wind){rect(-2,-68,4,9,timer<.26?'#fff47c':fire);rect(-2,-57,4,3,cream)}
 if(block){for(let i=-30;i<30;i++)rect(13+10*Math.cos(i/20),i-23,2,2,cream)}
 g.restore()
}
function draw(dt){
 g.save();shake-=dt;if(!reduce&&shake>0)g.translate(Math.round(2*Math.sin(time*144)),0);
 g.drawImage(bg,0,0);
 for(let i=0;i<85;i++)rect((i*127+time*(12+i%21))%480,(i*39+time*12+Math.sin(time+i)*5)%229,1+i%3,1,i%4?'#fe4a24':cream);
 if(dash>0&&!reduce)trail.push({x:hero.x,y:hero.y,t:.13});
 trail=trail.filter(p=>p.t>0);for(const p of trail){p.t-=dt;g.globalAlpha=Math.max(0,p.t);fighter({...hero,x:p.x,y:p.y})}g.globalAlpha=1;
 fighter(foe);fighter(hero);
 if(freeze>0&&!reduce)rect(0,0,480,270,'#ffdc9c16');
 particles=particles.filter(p=>p.life>0);for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=380*dt;p.life-=dt;line(p.x,p.y,p.x+p.vx*.035,p.y+p.vy*.035,1,p.col)}
 g.restore();
 const hp=f=>'<div style="margin-top:.5em;width:34cqw;height:1cqw;background:#260f29;border:2px solid #ffd294"><div style="height:100%;width:'+f.hp/12*100+'%;background:'+(f===hero?'#ff5938':'#cb94ff')+';float:'+(f===hero?'left':'right')+'"></div></div>';
 $('left').innerHTML='RONIN　<b>'+(dashCD<=0?'DASH READY':'')+'</b>'+hp(hero);
 $('right').innerHTML='ONI'+hp(foe);$('right').style.textAlign='right';
 if(mode==='play'&&phase==='wind')$('message').textContent=timer<.26?'K  /  PARRY NOW':follow?'ARMORED STRIKE':'INCOMING';
}
document.querySelector('footer small').textContent='A/D MOVE　 W JUMP　 J COMBO　 K PARRY　 L DASH　 R RETRY';
reset();panel('idle','Chain three strikes. Jump, dash or parry on gold.');requestAnimationFrame(loop)

