const $=id=>document.getElementById(id),keys={},race=document.title==='Afterburn',reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
let mode='idle',audio,mute=false,last=0,time=0,flash=0,seed=633;
const rand=()=> (seed=seed*16807%2147483647)/2147483647;
function fx(f,d,end){
 if(!audio||mute)return;
 const o=audio.createOscillator(),g=audio.createGain(),n=audio.currentTime;
 o.type='triangle';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,n+d);
 g.gain.value=.22;g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(audio.destination);o.start();o.stop(n+d)
}
$('hud').innerHTML='<header><span id="left"></span><span id="right"></span></header><div id="message"></div><div id="panel"><section><small id="label"></small><h1 id="title"></h1><p id="desc"></p><button id="go"></button></section></div><footer><a href="index.html">‹ STUDIO</a><small>'+(race?'A / D &nbsp; STEER':'A / D &nbsp; MOVE　 J &nbsp; STRIKE　 K &nbsp; PARRY')+'　 R &nbsp; RESTART</small><small id="sound">M　SOUND ON</small></footer>';
function panel(state,desc){
 mode=state;$('panel').hidden=state==='play';$('message').textContent='';
 $('label').textContent=race?'01    /    MIRAGE CIRCUIT':'02    /    THE ASHEN PASS';
 $('title').textContent=state==='idle'?(race?'AFTERBURN':'Last Ember'):state==='win'?(race?'FINISH':'Victory'):(race?'OFF LINE':'Defeat');
 $('desc').textContent=desc||'';$('go').textContent=state==='idle'?'SPACE   /   START':'R   /   RETRY';
}
function start(){audio??=new AudioContext();audio.resume();reset();panel('play');fx(170,.35,720);$('go').blur()}
$('go').onclick=start;
onkeydown=e=>{
 const k=e.key.toLowerCase();if(e.repeat)return;keys[k]=1;
 if(k==='r'||k===' '&&mode!=='play'){e.preventDefault();start()}
 else if(k==='m'){mute=!mute;$('sound').textContent='M　SOUND '+(mute?'OFF':'ON')}
 else if(mode==='play'&&!race)action(k)
};
onkeyup=e=>keys[e.key.toLowerCase()]=0;
onblur=()=>Object.keys(keys).forEach(k=>keys[k]=0);
function axis(){return +(!!(keys.d||keys.arrowright))-+(!!(keys.a||keys.arrowleft))}
function loop(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;time+=dt;
 if(mode==='play')update(dt);
 flash-=dt;if(flash<=0)$('message').textContent='';
 draw(dt);requestAnimationFrame(loop)
}
function show(s){flash=.68;$('message').textContent=s}
