// Stage 3, the Express: a runaway cargo train at night. The train stands still in the game's
// coordinates and the world rushes past it, which looks the same and keeps the physics simple.
import {THREE,V,opt,R,rr,seed,mat,mesh,box,ball,cyl,tube,limb,glow,mist,shaderPlane,NOISE} from './kit.js';
import * as W from './world.js';
import {bake} from './rig.js';
export const SPEED=26,BEAM=1.02,CEIL=4; // metres a second; height of the low beams; tunnel ceiling
const F=-1.6; // flatcar floor
export const EXPRESS={name:'the Express',short:'Express',cleared:'Express cleared',end:206,pit:-3.9,
 ground:[[-9,12,0],[14.4,29,0],[31.6,47,F],[49.8,65,0],[67.6,84,0],[86.6,102,F],[117.6,133,0],[135.6,150,F],[152.6,168,0],[170.6,186,0],[188.6,203,0]],
 cars:['box','box','flat','tank','box','flat','box','flat','tank','box','box'],
 plats:[[36,39.8,.7],[42,45.4,.7],[91,94.6,.7],[96.6,99.8,.7],[139.4,143,.7],[145,148.4,.7]],
 movers:[],crumble:[103.4,105.5,107.6,109.7,111.8,113.9,116].map((x,i)=>[x,i%2?-.5:-.8]),
 checks:[-4,15.4,32.6,50.8,68.6,87.6,118.6,136.6,153.6,171.6,189.6],
 spawns:[ // [type, x, y]
  ['husk',9,0],['crawler',19,0],['husk',24,0],['rider',26,4],['turret',38,.7],['shield',44,F],['crawler',46,F],
  ['husk',56,0],['husk',58,0],['gnat',60,5],['gnat',61,4.4],['shield',63,0],['drone',64,5],
  ['crawler',73,0],['crawler',74.5,0],['husk',79,0],['shield',82,0],['turret',93,.7],['spitter',98.4,.7],['rider',99,4],
  ['gnat',109,5],['gnat',110,4.4],['gnat',111,5.4],['shield',123,0],['husk',126,0],['rider',128,4],['spitter',131,0],
  ['turret',141,.7],['crawler',144,F],['turret',147,.7],['drone',148,5],['husk',157,0],['shield',160,0],['crawler',163,0],['rider',165,4],['husk',166,0],
  ['spitter',176,0],['shield',178,0],['gnat',181,5],['gnat',182,4.4],['rider',183,4],['husk',184,0]],
 pickups:[['flame',22,2.1],['health',43.7,1.8],['laser',58,2.1],['homing',76,2.1],['health',93,1.9],['spread',109.7,1.9],['health',124,.9],['laser',141.2,1.9],['flame',160,2.1],['health',172,.9],['spread',180,2.1],['health',190,.9]],
 barrels:[[11,0],[28,0],[34,F],[64.2,0],[83,0],[89,F],[132,0],[137.4,F],[167,0],[177,0]],jets:[],
 // what the train runs into, and where you are standing when it is sighted
 sweeps:[[17,'beam'],[33,'beam'],[52,'beam'],[59,'beam'],[69,'tunnel'],[89,'beam'],[119,'beam'],[125,'beam'],[137.5,'tunnel'],[155,'beam'],[162,'beam'],[172,'beam']],
 arenas:[{kind:'engine',name:'The Iron Maw',at:191.4,min:189.1,max:202,cam:197.6,back:190.6,far:22,cy:2.6}],
 base:()=>0,fog:['#2b2c5c',30,110],rim:['#7fb4ff',.35,.75,-.35],sun:['#a9c4ff',1.5,-9,22,-5],sky:['#5a78d8','#5a2450',1.35],fill:['#ffd9b8',1.7,-5,5,14],build};
const wrap=(x,w)=>((x%w)+w)%w;
function build(scene,sun,hemi){seed(37);const L=EXPRESS,root=new THREE.Group(),chunks=[],m0=W.G.m,m=W.G.m=W.M();
  const chunk=(a,b,fn)=>{const g=new THREE.Group();W.into(g);fn(g);const k=bake(g);root.add(k);chunks.push({g:k,x0:a-11,x1:b+11})};
  const paint=['#b53a26','#2f7f96','#8d8a36','#b5642a','#7a4a86'].map(c=>mat(c,{metal:.35,rough:.55,grime:.95,scale:.9,rim:.9})),dark=mat('#1b2029',{metal:.5,rough:.6,grime:.7,rim:.7}),roof=mat('#3c444f',{metal:.5,rough:.38,grime:.9,scale:1.1,moss:'#24523c',rim:.6}),amber=mat('#2a1200',{glow:'#ffb04a',gi:3}),red=mat('#200',{glow:'#ff3b30',gi:3});
  L.ground.forEach(([a,b,y],i)=>{const w=b-a,c=(a+b)/2,kind=L.cars[i],p=paint[i%5];chunk(a,b,g=>{
     box(g,roof,w,.22,2.9,V(c,y-.11,0),0,.05);box(g,m.haz,w-.1,.07,.05,V(c,y-.1,1.47),0,.02);
     if(kind==='tank'){const o=cyl(g,p,V(a+.3,-1.75,0),V(b-.3,-1.75,0),1.45,1.45,32);for(let x=a+1.6;x<b;x+=2.9)cyl(g,dark,V(x,-1.75,0),V(x+.22,-1.75,0),1.5,1.5,32);for(let x=a+1;x<b;x+=2.2)box(g,dark,.1,.5,2.4,V(x,-.4,0),0,.02);box(g,amber,.9,.5,.05,V(c,-1.6,1.47),0,.03)}
     else if(kind==='flat'){box(g,dark,w,.5,2.6,V(c,y-.45,0),0,.05);for(let x=a+.5;x<b;x+=1.4)box(g,p,.12,.45,.1,V(x,y-.4,1.36),0,.02)}
     else{box(g,p,w-.2,2.75,2.7,V(c,-1.6,0),0,.06);for(let x=a+.5;x<b-.3;x+=.62)box(g,p,.16,2.4,.12,V(x,-1.55,1.38),0,.03);const d=c+rr(-2,2);box(g,dark,2.5,2.35,.1,V(d,-1.6,1.44),0,.04);box(g,p,1.1,2.1,.1,V(d-.6,-1.6,1.5),0,.04);box(g,p,1.1,2.1,.1,V(d+.6,-1.6,1.5),0,.04);box(g,dark,.8,.1,.9,V(d-4,y+.12,-.7),0,.03);box(g,amber,.5,.12,.05,V(d,-.28,1.5),0,.02)}
     box(g,dark,w+.4,.3,1.8,V(c,-3.05,0),0,.04);for(const q of[a+1.6,a+3,b-3,b-1.6])for(const z of[1.1,-1.1]){cyl(g,dark,V(q,-3.6,z-.1),V(q,-3.6,z+.12),.52,.52,24);cyl(g,m.steel,V(q,-3.6,z+.1),V(q,-3.6,z+.18),.24)}
     for(const[x,s]of[[a,-1],[b,1]]){cyl(g,dark,V(x,-2.9,0),V(x+s*1.4,-2.9,0),.13);box(g,red,.1,.18,.14,V(x-s*.12,y-.4,1.35),0,.02);glow(g,'#ff3b30',.9,V(x-s*.12,y-.4,1.6),.5)}
     W.leaves(g,m.grass,Math.round(w*16),W.grassG,o=>{o.position.set(rr(a,b),y-.02,R()<.7?rr(.9,1.4):rr(-1.4,-.7));o.rotation.set(rr(.1,.6),rr(-1.3,1.3),rr(-.9,-.1));o.scale.setScalar(rr(.4,.9))});
     for(let k=0;k<w*.45;k++){const x=rr(a+.4,b-.4),l=rr(.5,1.7);tube(g,m.root,[V(x,y+.02,1.2),V(x,y-.05,1.52),V(x-.15,y-l*.6,1.56),V(x-.35,y-l,1.54)],.03,.01,14,6);if(k%3===0){ball(g,m.podg,.07,V(x-.35,y-l,1.58));glow(g,'#ff2d8a',.7,V(x-.35,y-l,1.7),.5)}}})});
  L.plats.forEach(([a,b,y],i)=>chunk(a,b,g=>{const p=paint[(i+2)%5],h=y-F;box(g,p,b-a,h,2.1,V((a+b)/2,y-h/2,-.1),0,.05);box(g,roof,b-a,.1,2.2,V((a+b)/2,y-.05,-.1),0,.03);for(let x=a+.3;x<b;x+=.5)box(g,p,.14,h-.4,.1,V(x,y-h/2,.98),0,.02);box(g,m.haz,b-a-.1,.08,.05,V((a+b)/2,y-.12,1.02),0,.02)}));
  // everything below rushes past, so its surfaces must be fixed to the object and not to the world
  opt.local=true;const T=W.G.m=W.M(),pass=[],LOOP=190;
  const mover=(x,fn,loop=LOOP)=>{const g=new THREE.Group();W.into(g);fn(g);const k=bake(g,{shadow:false});root.add(k);k.traverse(o=>{o.castShadow=false});pass.push({g:k,x,loop});return k};
  const td=mat('#242748',{rough:.8,grime:.7,rim:1.1}),lf=mat('#1f5f72',{dbl:1,rough:.6,rim:1}),lp=mat('#5c2a78',{dbl:1,rough:.6,rim:1}),st=mat('#2b3348',{metal:.5,rough:.5,grime:.8,rim:.9});
  const trees=[0,1,2,3,4,5].map(i=>{const g=new THREE.Group();W.into(g);W.tree(0,-7,0,rr(12.5,16),td,i%2?lf:lp);return bake(g,{shadow:false})});
  for(let i=0;i<20;i++){const k=trees[i%6].clone();k.position.z=rr(-19,-11);k.traverse(o=>{o.castShadow=false});root.add(k);pass.push({g:k,x:i*9.5+rr(-2,2),loop:LOOP})}
  for(let i=0;i<14;i++)mover(i*13.57,g=>{cyl(g,st,V(0,-4.4,-4.6),V(0,6.2,-4.6),.13);box(g,st,1.5,.12,.12,V(.6,6.1,-4.6),0,.03);box(g,mat('#201400',{glow:'#ffc27a',gi:4}),.7,.1,.2,V(1.1,5.98,-4.6),0,.03);glow(g,'#ffb25e',3.4,V(1.1,5.8,-4.4),.6);cyl(g,st,V(0,4.4,-4.6),V(13.57,4.4,-4.6),.02,.02,5)});
  for(let i=0;i<16;i++)mover(i*18,g=>{for(let k=0;k<3;k++)W.tower(k*6+rr(-1,1),-42+rr(-9,6),rr(2.6,4.6),rr(14,34),k%2?'#2c2f66':'#3d2a66',1,rr(-.05,.05));if(i%2){const c=R()<.5?'#ff3fa0':'#35e0ff',y=rr(1,4),q=rr(0,8);box(g,st,1,6,.3,V(q,y,-30.3),0,.05);cyl(g,st,V(q,-12,-30.3),V(q,y,-30.3),.2);box(g,mat('#101020',{glow:c,gi:1.8}),.55,rr(3.5,5.4),.3,V(q,y,-30),0,.05);glow(g,c,9,V(q,y,-29.5),.25)}},288);
  for(let i=0;i<5;i++)mover(i*38+9,g=>tube(g,mat('#33285a',{rough:.6,grime:.7,scale:.5,rim:1}),[V(-9,-8,-26),V(-6,6,-25),V(1,rr(9,12),-26),V(7,6,-27),V(10,-8,-27)],1.1,.5,60,14,.07));
  const blk=new THREE.MeshBasicMaterial({color:'#03050e',side:THREE.DoubleSide});for(let i=0;i<9;i++)mover(i*21+5,g=>W.leaves(g,blk,9,W.leafGeo(.5,2.1),o=>{o.position.set(0,-4.9,4.6);o.rotation.set(rr(.1,.5),0,rr(-1.1,1.1),'ZYX');o.scale.setScalar(rr(.5,.8))}));
  // low beam: a signal gantry with a hanging sign
  const hide=k=>{k.visible=false;return k};
  const beams=[0,1,2].map(()=>{const g=new THREE.Group();W.into(g);for(const z of[-2.6,2.4])cyl(g,st,V(0,-4.4,z),V(0,7,z),.17);box(g,st,.5,.5,5.4,V(0,6.6,0),0,.05);box(g,T.haz,.42,1.1,4.6,V(0,BEAM+.55,0),0,.05);for(let q=0;q<5;q++)box(g,mat('#15171b'),.44,1.12,.34,V(0,BEAM+.55,-1.8+q*.95),0,.01,0,.5);box(g,st,.34,4,3.4,V(0,4.1,0),0,.05);for(const z of[-1.6,1.6]){box(g,mat('#200',{glow:'#ff3b30',gi:4}),.5,.22,.3,V(0,BEAM+1.3,z),0,.04);glow(g,'#ff3b30',2.6,V(-.3,BEAM+1.3,z+.2),.8)}const k=hide(bake(g));root.add(k);return k});
  // tunnel: cut open on our side, 130 metres long
  const LEN=130,conc=mat('#3a3d55',{rough:.9,grime:.9,scale:.5,rim:.4,panel:.4}),lamp=mat('#201400',{glow:'#ffb25e',gi:4});
  const tunnel=(()=>{const g=new THREE.Group();W.into(g);box(g,conc,LEN,14,1,V(LEN/2,0,-4.2),0,.05);box(g,conc,LEN,9,6.4,V(LEN/2,CEIL+4.7,-.6),0,.05);for(let x=0;x<=LEN;x+=6.5){box(g,st,.7,8.4,.7,V(x,-.4,-3.6),0,.05);box(g,st,.7,.5,6.4,V(x,CEIL+.24,-.6),0,.05);box(g,lamp,1.5,.12,.12,V(x+3.2,2.6,-3.62),0,.03);glow(g,'#ffb25e',2.8,V(x+3.2,2.6,-3.3),.55)}box(g,T.haz,.5,1,6.6,V(-.1,CEIL+.6,-.6),0,.05);for(const z of[1.9,-2.8]){box(g,mat('#200',{glow:'#ff3b30',gi:4}),.4,.4,.4,V(-.3,CEIL+.6,z),0,.05);glow(g,'#ff3b30',3,V(-.5,CEIL+.6,z),.8)}const k=hide(bake(g,{shadow:false}));k.traverse(o=>{o.castShadow=false});root.add(k);return k})();
  opt.local=false;W.G.m=m0;
  // track, sky and rain follow the camera
  const tr=new THREE.ShaderMaterial({uniforms:{s:{value:0},fogc:{value:new THREE.Color('#2b2c5c')}},vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:'varying vec3 w;uniform float s;uniform vec3 fogc;'+NOISE+`void main(){float x=w.x+s;float n=fbm(vec3(x*.12,w.z*2.6,1.)),b=fbm(vec3(x*.05,w.z*.5,7.));vec3 c=mix(vec3(.012,.016,.04),vec3(.07,.075,.13),n);c=mix(c,vec3(.02,.07,.07),smoothstep(.4,.65,b)*step(w.z,-3.));
    float in1=smoothstep(2.2,2.,abs(w.z));c=mix(c,vec3(.05,.045,.06)*(.7+.6*step(.5,fract(x*.55))),in1*.8);float r=smoothstep(.12,.06,abs(abs(w.z)-1.1));c=mix(c,vec3(.32,.42,.62),r);float wet=smoothstep(.52,.7,b)*.16;c+=vec3(.5,.35,.75)*wet;gl_FragColor=vec4(mix(c,fogc*.35,smoothstep(-12.,-60.,w.z)),1.);}`});
  const track=new THREE.Mesh(new THREE.PlaneGeometry(190,84),tr);track.rotation.x=-Math.PI/2;track.position.set(0,-4.15,-36);
  const back=new THREE.Group();root.add(back);back.add(track);W.into(back);const sky=W.sky('#050a24','#2c2468','#a63c80','#cfe0ff',-14,13,4.2);
  mist(back,140,20,V(0,-1,-46),'#6a4aa8',.7,1);mist(back,90,11,V(0,-3,-16),'#4a62b0',.5,4);
  const rain=shaderPlane(back,44,26,V(0,2.4,3.2),`uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}void main(){float a=0.;for(int i=0;i<3;i++){float k=float(i),sc=1.+k*.55;vec2 p=vUv*vec2(44.,26.);p.y+=p.x*-.62;p*=sc;vec2 q=vec2(p.x*2.1+k*7.,p.y*.32);float c=floor(q.x);q.y+=t*(3.4+h(vec2(c,k))*1.6);float f=h(vec2(c,floor(q.y)+k*13.));float l=fract(q.y),w=abs(fract(q.x)-.5);a+=step(.8,f)*smoothstep(.0,.35,l)*smoothstep(.62,.35,l)*smoothstep(.09,.0,w)*(.34-.08*k);}gl_FragColor=vec4(vec3(.62,.75,1.)*a,1.);}`,{t:{value:0}},true);rain.renderOrder=9;
  const U=sky.material.uniforms,a0=U.a.value.clone(),b0=U.b.value.clone(),lit=new THREE.Color('#8fa4ff');
  return{root,sweeps:[],dim:0,follow(x,y,t=0){const s=t*SPEED;back.position.set(x,y-2.4,0);track.position.y=-4.15-(y-2.4);tr.uniforms.s.value=s;rain.material.uniforms.t.value=t%600;
     for(const p of pass){const X=wrap(p.x-s-x+p.loop/2,p.loop)-p.loop/2;p.g.position.x=x+X;p.g.visible=Math.abs(X)<(p.loop>200?75:p.loop/2-1)}
     for(const c of chunks)c.g.visible=x>c.x0&&x<c.x1;
     let bi=0,tun=null;for(const w of this.sweeps)if(w.kind==='beam'){const k=beams[bi++%3];k.position.x=w.x;k.userData.on=true}else tun=w;beams.forEach((k,i)=>k.visible=i<bi);tunnel.visible=!!tun;if(tun)tunnel.position.x=tun.x;
     // darker inside the tunnel, and soft sheet lightning outside
     const want=tun?Math.max(0,Math.min(1,(x+4-tun.x)/8,(tun.x+LEN-x+4)/8)):0;this.dim+=(want-this.dim)*.2;rain.visible=this.dim<.5;const q=t%11.3,fl=q<.9?Math.sin(q/.9*Math.PI)*.3:0;U.a.value.lerpColors(a0,lit,fl);U.b.value.lerpColors(b0,lit,fl*.8);
     if(root.visible){sun.intensity=L.sun[1]*(1-.75*this.dim)+fl*1.5;hemi.intensity=L.sky[2]*(1-.45*this.dim)+fl}}}}
export const TUNNEL=130;
// a raider on a hover sled
export function makeRider(){const g=new THREE.Group();opt.local=true;const p=new THREE.Group(),A=mat('#3b3f4a',{metal:.55,rough:.45,grime:.8,scale:3,rim:1}),B=mat('#5a2560',{rough:.4,grime:.6,scale:3,rim:1}),pk=mat('#30001a',{glow:'#ff2d8a',gi:3}),cy=mat('#002',{glow:'#5fc8ff',gi:3});
  limb(p,A,V(-.85,0),V(.9,.02),.2,.13,.3);box(p,A,1.1,.1,.9,V(-.1,-.12),0,.04);for(const s of[-.42,.42]){cyl(p,A,V(-.95,-.1,s),V(-.3,-.1,s),.17);cyl(p,cy,V(-1,-.1,s),V(-.95,-.1,s),.13)}ball(p,pk,.13,V(.92,.02),1,.8,1);cyl(p,mat('#15131b'),V(.5,-.2),V(1.25,-.2),.06);
  limb(p,B,V(-.3,.2),V(-.02,.8),.17,.2,.2);ball(p,A,.18,V(.08,1.05),1.1,1,1);ball(p,pk,.07,V(.24,1.07));limb(p,B,V(0,.75,.2),V(.45,.35,.18),.07,.05);limb(p,B,V(-.3,.2,.2),V(.15,.05,.26),.1,.06);glow(p,'#5fc8ff',1.7,V(-1.1,-.1,.3),.7);opt.local=false;const k=bake(p);g.add(k);
  g.userData.anim=(dt,vx)=>{k.rotation.z+=(-vx*.04-k.rotation.z)*Math.min(1,dt*5)};return g}
// the engine: an armoured locomotive with a furnace for a mouth. x 0 is its rear face
export function makeEngine(){opt.local=true;const g=new THREE.Group(),A=mat('#4c5468',{metal:.6,rough:.42,grime:.95,scale:1.1,panel:.7,rim:1}),B=mat('#8f3324',{metal:.45,rough:.5,grime:.95,scale:1.2,rim:1}),D=mat('#181c25',{metal:.5,rough:.55,grime:.7,rim:.8}),bone=mat('#c9b79a',{rough:.5,grime:.6,rim:.6}),fl=mat('#4a1f4e',{rough:.35,grime:.6,scale:3,rim:1}),pk=mat('#30001a',{glow:'#ff2d8a',gi:3}),hot=mat('#2a0a02',{glow:'#ff6a1c',gi:3.4});
  box(g,A,15,5.2,3.3,V(8,.9,-.2),0,.12);box(g,B,14.6,.8,3.5,V(8,3.4,-.2),0,.08);box(g,D,15.4,.7,3,V(8,-2.6,-.2),0,.06);cyl(g,A,V(2.4,4.1,-.2),V(15,4.1,-.2),1.25,1.25,28);for(let x=3;x<15;x+=2)cyl(g,B,V(x,4.1,-.2),V(x+.25,4.1,-.2),1.34,1.34,28);
  for(const x of[4,8.4]){cyl(g,D,V(x,5,-.2),V(x,6.6,-.2),.42,.6);cyl(g,hot,V(x,6.55,-.2),V(x,6.64,-.2),.5)}
  for(let x=1.8;x<15;x+=2.3)cyl(g,D,V(x,-3.3,1.2),V(x,-3.3,1.5),.85,.85,26);
  // face: a frame of plates around the furnace, with teeth
  box(g,B,.7,1.2,3.6,V(.3,4,-.1),.08,.1);box(g,A,.8,1.2,3.5,V(.2,-.45,-.1),0,.1);for(const z of[1.35,-1.55])box(g,A,.8,3,.7,V(.2,1.9,z),0,.1);box(g,D,.5,2.9,2.6,V(.65,1.9,-.1),0,.05);
  for(let i=0;i<6;i++){const z=-1.1+i*.42;limb(g,bone,V(-.05,3.4,z),V(-.35,2.75,z),.11,.01);limb(g,bone,V(-.05,.2,z),V(-.35,.8,z),.11,.01)}
  for(let i=0;i<9;i++){const z=rr(-1.5,1.6),y=rr(3.6,4.7);tube(g,fl,[V(.4,y,z),V(-.2,y+rr(.4,1),z),V(rr(.5,2),y+rr(1,2),z),V(rr(2.5,5),y+rr(.4,1.8),z)],.16,.03,24,8,.12)}
  for(const y of[1.15,.35]){box(g,D,.7,.34,.5,V(-.15,y,.9),0,.05);box(g,pk,.1,.12,.3,V(-.52,y,.9),0,.02)}
  const b=bake(g);opt.local=false;const part=(m,r,p,sx=1)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,24,18),m);o.position.copy(p);o.scale.set(sx,1,1);b.add(o);return o};
  const em=new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,.35,1.3)}),eyes=[V(-.2,4.15,.9),V(-.3,-.5,1)].map(p=>{const o=part(em,.42,p,.7);return[o,glow(b,'#ff2d8a',2.6,p.clone().add(V(-.1,0,.3)),.7)]}),core=part(new THREE.MeshBasicMaterial({color:new THREE.Color(3.2,1.1,.3)}),.72,V(.1,1.9,.3),.6),coreGlow=glow(b,'#ff6a1c',5.5,V(-.2,1.9,.9),.8);
  opt.local=true;const dg=new THREE.Group();box(dg,B,.3,2.6,2.4,V(0,0,0),0,.08);for(let i=0;i<3;i++)box(dg,D,.36,.16,2.3,V(-.02,-.8+i*.8,0),0,.03);opt.local=false;const door=bake(dg);door.position.set(-.1,1.9,.15);b.add(door);
  b.userData={eyes,core,coreGlow,door};return b}
