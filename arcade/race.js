const T=THREE,renderer=new T.WebGLRenderer({canvas:$('view'),alpha:true,antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(65,16/9,.1,400);
renderer.setSize(1280,720,false);scene.fog=new T.FogExp2(0xe86286,.009);
const sky=$('sky').getContext('2d'),grad=sky.createLinearGradient(0,0,0,435);
['#140d49','#392593','#a142ba','#ff5376','#ffaf59'].forEach((v,i)=>grad.addColorStop(i/4,v));
sky.fillStyle=grad;sky.fillRect(0,0,1600,900);
for(let i=0;i<460;i++){sky.fillStyle='#ffeaff99';sky.fillRect(rand()*1600,rand()*280,2,2)}
sky.shadowColor='#ff853e';sky.shadowBlur=55;
for(let y=-148;y<=148;y++){
 if(y>-65&&(y+72)%16<(y+85)/16)continue;
 let w=Math.sqrt(148**2-y*y);sky.fillStyle='hsl('+(44-y*.17)+' 100% '+(72-y*.1)+'%)';sky.fillRect(800-w,299+y,w*2,1)
}
const mat=new Map(),cube=new T.BoxGeometry();
function mesh(parent,geo,color,x,y,z){
 if(!mat.has(color))mat.set(color,new T.MeshBasicMaterial({color}));
 const o=new T.Mesh(geo,mat.get(color));o.position.set(x,y,z);parent.add(o);return o
}
function box(parent,color,x,y,z,w,h,d){
 const o=mesh(parent,cube,color,x,y,z);o.scale.set(w,h,d);return o
}
const cyan=0x56ffff,pink=0xff167e,dark=0x110d29;
const ship=new T.Group();scene.add(ship);
function hull(x,y,z,w,h,d,col){
 const o=box(ship,col,x,y,z,w,h,d);o.rotation.x=.12;return o
}
hull(0,0,0,1.26,.42,3,dark);hull(0,.25,0,1,.32,2,0x4e4388);
hull(0,.46,-.22,.8,.24,1.18,0x141932);hull(0,.59,-.25,.45,.025,.95,cyan);
for(let s of [-1,1]){
 hull(.76*s,.17,.19,.52,.16,2.64,0xff405d).rotation.y=.23*s;
 hull(1.22*s,.04,.6,.45,.44,1.85,0x352a65);
 hull(1.22*s,.28,.61,.45,.07,1.87,0xff674a);
 hull(1.38*s,.54,1,.08,.86,.56,0xed275e).rotation.z=-s*.37;
 hull(1.33*s,.95,1,.14,.05,.55,cyan).position.x=s*1.54;
 hull(.53*s,.16,1.47,.88,.095,.08,pink);
 box(ship,cyan,1.22*s,-.06,1.56,.37,.23,.1);
 const flame=mesh(ship,new T.ConeGeometry(.19,2,8),cyan,1.22*s,-.06,2.58);
 flame.rotation.x=Math.PI/2;
 const glow=new T.Sprite(new T.SpriteMaterial({map:glowMap(),transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 glow.position.set(1.22*s,-.06,1.78);glow.scale.set(2,2,1);ship.add(glow)
}
function glowMap(){
 const p=document.createElement('canvas');p.width=p.height=64;let c=p.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,'white');g.addColorStop(.28,'#00efff');g.addColorStop(1,'#00ccff00');c.fillStyle=g;c.fillRect(0,0,64,64);return new T.CanvasTexture(p)
}
const road=new T.Group();scene.add(road);
box(scene,0x191637,0,-.2,-115,22,.35,260);
for(let s of [-1,1]){
 box(scene,pink,10*s,.02,-115,.23,.1,260);
 box(scene,cyan,9.5*s,.02,-115,.06,.08,260);
 for(let j=1;j<=4;j++)box(scene,0x533478,2*s*j,0,-115,.035,.02,260)
}
for(let i=0;i<38;i++){
 box(road,0x633573,0,0,-i*6,20,.035,.055);
 for(let s of [-1,1]){
 box(road,0xff9aac,8.9*s,.01,-i*6,.25,.035,3);
 box(road,0x471d53,s*10.5,.45,-i*6,.36,.95,5.95);
 box(road,pink,s*10.5,.95,-i*6,.4,.09,5.95)
 }
}
const cliffs=[];
for(let s of [-1,1])for(let i=0;i<52;i++){
 const p=new T.Group();scene.add(p);p.position.set(s*(16+rand()*6),0,i*5);cliffs.push(p);
 const h=5+rand()**2*32;
 for(let j=0;j<2;j++){
 const o=mesh(p,new T.DodecahedronGeometry(1),0x241341,s*j*8,0,0);
 o.material=new T.MeshStandardMaterial({color:j?0x8c428b:0x59317c,flatShading:true});o.scale.set(3.5+j*5,h+j*9,7);o.rotation.z=-s*.17;o.rotation.y=rand()*4
 }
 if(i%3===0){box(p,cyan,s*11.3-p.position.x,2,0,.12,4,.17);box(p,pink,s*11.3-p.position.x,4,0,.5,.3,.4)}
}
scene.add(new T.AmbientLight(0x937bff,.72));let sun=new T.DirectionalLight(0xff624b,5);sun.position.set(-3,4,-6);scene.add(sun);
const route=[0,-4,4,6,0,-6,-3,5,0,6,-5,0];
const hoops=route.map((x,i)=>{
 const p=new T.Group();p.position.set(x,0,-32-i*46);scene.add(p);
 for(let s of [-1,1]){
 box(p,dark,3.4*s,3,0,.65,6,.65);box(p,cyan,3.36*s,3,.35,.27,6,.1);
 box(p,pink,3.4*s,1,.43,.7,.33,.12);
 }
 box(p,cyan,0,6,0,7.1,.35,.65);box(p,0xffffff,0,6,.36,7,.12,.04);
 return p
});
let x,v,d,n,score,speed;
function reset(){x=v=d=n=score=0;speed=22}
function update(dt){
 v+=(axis()*17-v)*(1-Math.exp(-10*dt));x=T.MathUtils.clamp(x+v*dt,-8,8);speed=22+d*.025;d+=dt*speed;
 if(d>=32+n*46){
 if(Math.abs(x-route[n])<3.2){score++;show('GATE  +1');fx(440,.18,1100)}
 else{show('MISSED');fx(135,.25,40)}
 if(++n===route.length)panel(score>=8?'win':'loss',score+' / 12 gates cleared   ·   8 to qualify')
 }
}
function draw(){
 road.position.z=d%6;
 cliffs.forEach((p,i)=>p.position.z=12-((i%52*5-d%260+260)%260));
 hoops.forEach((p,i)=>{p.position.z=d-32-i*46;p.visible=i>=n&&p.position.z>-175; p.scale.y=i===n?1:.75});
 ship.position.set(x,.92+.055*Math.sin(time*5),0);ship.rotation.z=-v*.021;ship.rotation.y=-v*.012;
 cam.position.set(x*.82,3.75,7.7);cam.lookAt(x*.7,1.1,-15);cam.rotation.z+=reduce?0:-v*.003;
 renderer.render(scene,cam);
 $('left').innerHTML='<strong>'+Math.round(speed*9)+'</strong> <b>KM/H</b>';
 $('right').innerHTML='<b>GATES</b>　'+score+' / 12　 ·　'+Math.min(100,Math.floor(d/538*100))+'%'
}
reset();panel('idle','Clear 8 of 12 neon gates before the finish.');requestAnimationFrame(loop)


