// Stage 5, the Undercity: dark tunnels that lead down. Light comes from your flashlight,
// your shots, and the hanging lamps you shoot to switch on.
import {THREE,V,opt,R,rr,seed,mat,box,ball,cyl,tube,limb,glow,mist,NOISE} from './kit.js';
import * as W from './world.js';
import {bake} from './rig.js';
const B=-24,C=-44; // floor heights of the second and third levels
export const UNDERCITY={name:'the Undercity',short:'Undercity',cleared:'Undercity cleared',end:211,dark:true,
 ground:[[-9,16,0],[18.6,36,0],[38.4,60,-.3],[60.3,98,B],[100.4,118,B],[120.6,134,B],[150.4,170,B],[170.3,200,C],[202.4,219.8,C]],
 plats:[[9,13,2.5],[29,33.4,2.4],[43,47,2.3],[54,58,2.4],
  [63.4,68.4,-3.4],[71.4,76.4,-6.8],[61.4,66,-10.2],[69.4,74,-13.6],[63,68,-17],[72,76.4,-20.2],
  [84,88.4,B+2.5],[92,96,B+2.6],[104,108,B+2.4],[125,129,B+2.6],[154,158,B+2.5],[162,166,B+2.6],
  [172.4,177,C+16.6],[179,183.4,C+13.2],[171.6,176,C+9.8],[178,182.6,C+6.4],[173,177,C+3.2],
  [189,193,C+2.5],[204.6,208,C+2.7],[214,217.4,C+2.7]],
 movers:[{x:137.2,y:B+.1,w:3.2,dx:1.3,dy:0,per:4.2},{x:142.2,y:B+.6,w:3.6,dx:0,dy:.9,per:3.8},{x:147.2,y:B+.2,w:3.2,dx:1.3,dy:0,per:4.4}],crumble:[],
 checks:[-4,19.8,39.6,80.4,101.6,121.8,151.6,188,203.4],
 walls:[[57.8,60.3,-44,-1],[77.3,79.4,B+3.6,10],[167.8,170.3,-64,B-1],[184.3,186.4,C+3.6,-13]],
 climbs:[{x0:60.3,x1:77.3,y0:B,top:-.6,cam:68.8,down:1},{x0:170.3,x1:184.3,y0:C,top:B-.6,cam:177.3,down:1}],
 lamps:[[13.4,4.7],[33,4.8],[51,4.6],[70,-7],[66.4,-16],[88,B+4.8],[110,B+4.8],[124,B+4.8],[142,B+5.6],[160,B+4.8],[177.4,C+14],[190.4,C+4.9]],
 spawns:[ // [type, x, y]
  ['husk',8,0],['crawler',15,0],['stalker',24,0],['stalker',28,0],['turret',31,2.4],['husk',34,0],['gnat',36,5],['gnat',37,4.4],
  ['stalker',45,-.3],['turret',45,2.3],['shield',55,-.3],['stalker',58,-.3],['drone',57,5],['spitter',56,2.4],
  ['stalker',74,-6.8],['turret',63.4,-10.2],['gnat',70,-8],['gnat',66,-9],['stalker',72,-13.6],['spitter',65.4,-17],['drone',69,-14],['stalker',72,B],
  ['husk',86,B],['stalker',89,B],['stalker',92,B],['turret',94,B+2.6],['shield',96,B],['drone',95,B+5],['stalker',106,B],['spitter',106,B+2.4],['stalker',113,B],['stalker',116,B],['gnat',117,B+5],['gnat',118,B+4.4],['gnat',119,B+5.4],
  ['shield',125,B],['turret',127,B+2.6],['stalker',131,B],['stalker',133,B],['drone',141,B+5],['gnat',146,B+5],['gnat',147,B+4.4],
  ['stalker',154,B],['turret',156,B+2.5],['husk',160,B],['shield',163,B],['spitter',164.4,B+2.6],['stalker',167,B],['stalker',168.4,B],
  ['stalker',181,C+13.2],['turret',173.4,C+9.8],['gnat',178,C+11],['gnat',180,C+10],['stalker',180,C+6.4],['drone',177,C+9],['husk',180,C],
  ['stalker',191,C],['spitter',191,C+2.5],['stalker',194,C],['shield',196,C],['stalker',198,C]],
 pickups:[['laser',11,3.6],['health',31,3.5],['flame',45,3.4],['health',68,-2.3],['spread',73.6,-12.4],['health',86,B+3.6],['homing',106,B+3.5],['health',127,B+3.7],['laser',142.2,B+3.4],['health',156,B+3.6],['flame',175,C+10.9],['spread',191,C+3.6],['health',204,C+.9]],
 barrels:[[12.6,0],[33.6,0],[53,-.3],[90.6,B],[97,B],[129.6,B],[165.4,B],[195,C]],
 // live cables in the floor: [x, floor height, height, seconds into the cycle]
 chase:{at:102.6,to:134.5,y:B,speed:2.2},zap:true,jets:[[48.6,-.3,2.4,0],[50.6,-.3,2.4,.5],[52.6,-.3,2.4,1],[103,B,2.4,0],[110.6,B,2.6,1.5],[123,B,2.4,0],[158.8,B,2.6,0],[160.8,B,2.6,1.5],[187.6,C,2.4,.6]],
 arenas:[{kind:'hunters',name:'The Hunters',oy:C,at:205.4,min:203,max:219.2,cam:211.1,back:204.2,far:25,cy:3.3}],
 base:(x,y)=>x<=60.3?0:x<=77.3?(y>-1?0:B):x<=170.3?B:x<=184.3?(y>B-1?B:C):C,
 fog:['#04070e',16,52],rim:['#22344e',.3,.8,-.2],sun:['#6f8fc8',.16,-5,22,6],sky:['#33507a','#10241c',.3],fill:['#8fb4ff',.12,-5,5,14],build};
function build(){seed(77);const L=UNDERCITY,root=new THREE.Group(),chunks=[];
  const m=W.G.m={...W.M(),conc:mat('#69717c',{rough:.38,metal:.15,grime:1,scale:1,moss:'#2c4a34',rim:.6}),grass:mat('#3f6b4a',{dbl:1,grime:.6,rim:.5,scale:.7})};
  const brick=mat('#7d6a60',{rough:.7,grime:1,scale:.9,panel:1.1,rim:.3}),tile=mat('#7f9a98',{rough:.3,grime:1,scale:1,panel:1.9,rim:.4}),pipe=mat('#6e7f86',{metal:.6,rough:.35,grime:.9,scale:1.4,rim:.7}),rust=mat('#9a4c2a',{metal:.5,rough:.5,grime:1,scale:1.2,rim:.7}),dark=mat('#2a3038',{metal:.4,rough:.5,grime:.7,rim:.5}),teal=mat('#06302c',{glow:'#3affd0',gi:1.2}),sludge=mat('#02120a',{glow:'#2f9a5a',gi:.5,rough:.2});
  const chunk=(a,b,fn,o={})=>{const g=new THREE.Group();W.into(g);fn(g);const k=bake(g,{shadow:!o.flat});if(o.flat)k.traverse(q=>{q.castShadow=false});root.add(k);chunks.push({g:k,x0:a-(o.pad||10),x1:b+(o.pad||10),y0:o.y0??-999,y1:o.y1??999})};
  const near=(y,k=13)=>({y0:y-k,y1:y+k});
  // floors
  L.ground.forEach(([a,b,y])=>{for(let x=a;x<b-.1;){const e=b-x<13?b:x+9,x0=x;chunk(x0,e,g=>{W.platform(x0,e,y,3,.6,{g:16,bare:true});box(g,dark,e-x0,.5,2.6,V((x0+e)/2,y-.9,-.1),0,.05);for(let p=x0+2;p<e;p+=5.5)box(g,brick,1.3,9,1.8,V(p,y-5.6,-.8),0,.08);
      for(const z of[.75,-.55])box(g,pipe,e-x0,.1,.09,V((x0+e)/2,y+.05,z),0,.02);for(let q=x0+.5;q<e;q+=1.1)box(g,dark,.24,.07,1.9,V(q,y+.01,.1),0,.02);
      for(let i=0;i<2;i++){const p=rr(x0+.6,e-.6);cyl(g,mat('#cfc6a8',{rough:.6}),V(p,y,-1.15),V(p,y+.4,-1.15),.05);ball(g,teal,.2,V(p,y+.42,-1.15),1,.5,1);glow(g,'#3affd0',1.3,V(p,y+.45,-1),.3)}},near(y));x=e}});
  L.plats.forEach(([a,b,y])=>chunk(a,b,g=>{W.platform(a,b,y,2.2,.3,{g:10});for(const s of[a+.4,b-.4])cyl(g,dark,V(s,y-.2,-.9),V(s,y+5,-.9),.04)},near(y)));
  L.jets.forEach(([x,y])=>chunk(x,x,g=>{box(g,dark,.9,.1,1.7,V(x,y+.06,.2),0,.03);for(const s of[-.24,.24]){cyl(g,rust,V(x+s,y+.08,.2),V(x+s,y+.34,.2),.07);ball(g,mat('#001018',{glow:'#5fc8ff',gi:2.5}),.09,V(x+s,y+.38,.2))}},near(y)));
  // tunnel walls and ceilings: [from, to, floor]
  for(const[a,b,y]of[[-22,60,0],[79,170,B],[186,232,C]])for(let x=a;x<b;x+=9){const e=Math.min(b,x+9),w=e-x,c=(x+e)/2,k=Math.floor(x/9)%2;chunk(x,e,g=>{box(g,k?brick:tile,w,14,.8,V(c,y+1,-4.2),0,.02);box(g,brick,w,8,6.4,V(c,y+10.9,-1.4),0,.05);box(g,dark,w,.4,.3,V(c,y+6.8,1.6),0,.04);
      box(g,brick,1.1,12,1.2,V(x,y+1,-3.5),0,.08);tube(g,brick,[V(x,y+4.6,-3.2),V(x+w*.25,y+6.1,-3.2),V(x+w/2,y+6.6,-3.2),V(x+w*.75,y+6.1,-3.2),V(e,y+4.6,-3.2)],.35,.35,30,8);
      for(const[h,r]of[[3.9,.2],[4.45,.12],[1.1,.16]]){cyl(g,h===4.45?rust:pipe,V(x,y+h,-3.5),V(e,y+h,-3.5),r);cyl(g,dark,V(c,y+h,-3.5),V(c+.2,y+h,-3.5),r*1.35)}
      if(R()<.55){const q=rr(x+1.5,e-1.5);cyl(g,dark,V(q,y+2.6,-3.8),V(q,y+2.6,-3.5),1.15);cyl(g,mat('#04080a'),V(q,y+2.6,-3.7),V(q,y+2.6,-3.46),.95)}else{const q=rr(x+1.5,e-1.5);box(g,dark,2.6,1.1,.12,V(q,y+2.7,-3.7),0,.04);const cl=R()<.5?'#ff3fa0':'#35e0ff';box(g,mat('#101020',{glow:cl,gi:1.1}),2.1,.1,.05,V(q,y+2.95,-3.6),0,.01);box(g,mat('#101020',{glow:cl,gi:1.1}),1.3,.1,.05,V(q-.4,y+2.55,-3.6),0,.01);glow(g,cl,2.4,V(q,y+2.7,-3.3),.16)}
      for(let i=0;i<2;i++){const q=rr(x,e);tube(g,m.root,[V(q,y+6.7,rr(-2,1)),V(q+.2,y+5.4,-1),V(q+rr(-.4,.4),y+rr(3.8,4.8),-1)],.07,.015,18,7,.1)}},{flat:true,...near(y,16)})}
  // shafts
  for(const[a,b,lo,hi]of[[60.3,77.3,B,0],[170.3,184.3,C,B]]){for(let y=lo-6;y<hi+9;y+=6)chunk(a,b,g=>{box(g,brick,b-a+4,6,.8,V((a+b)/2,y+3,-4.6),0,.02);for(let q=a+1.6;q<b;q+=4)cyl(g,q%3>1.5?rust:pipe,V(q,y,-3.9),V(q,y+6,-3.9),.28);box(g,dark,b-a,.3,.5,V((a+b)/2,y,-3.8),0,.04);const s=R()<.5?a+3:b-3;box(g,mat('#1a0b00',{glow:'#ff9a3c',gi:1.1}),.5,.16,.1,V(s,y+3.4,-3.6),0,.02);glow(g,'#ff9a3c',2.2,V(s,y+3.3,-3.2),.22)},{flat:true,...near(y+3,14)})}
  L.walls.forEach(([a,b,y0,y1])=>{for(let y=y0;y<y1;y+=3){const h=Math.min(3,y1-y);chunk(a,b,g=>{box(g,brick,b-a,h-.04,3.6,V((a+b)/2,y+h/2,-.1),0,.05);box(g,dark,b-a+.12,.26,3.7,V((a+b)/2,y+.13,-.1),0,.03)},near(y,14))}});
  for(const[a,b,y]of[[-30,60,-5.4],[60,170,B-5.4],[170,240,C-5.4]]){const g=new THREE.Group();W.into(g);box(g,sludge,b-a,.4,7,V((a+b)/2,y,-.6),0,.02);mist(g,b-a,5,V((a+b)/2,y+1.6,1),'#2f9a6a',.3,a);const k=bake(g,{shadow:false});root.add(k);chunks.push({g:k,x0:a-12,x1:b+12,y0:y-9,y1:y+16})}
  // hanging lamps; each lights its hall once it is shot
  const bulbM=[new THREE.MeshBasicMaterial({color:'#0f4a5c'}),new THREE.MeshBasicMaterial({color:new THREE.Color(3,2.5,1.7)})];
  const lamps=L.lamps.map(([x,y])=>{opt.local=true;const g=new THREE.Group();cyl(g,dark,V(0,.3),V(0,6),.03);cyl(g,rust,V(0,.02),V(0,.42),.55,.16);const k=bake(g);opt.local=false;k.position.set(x,y,.1);const o=new THREE.Mesh(new THREE.SphereGeometry(.26,18,12),bulbM[0]);k.add(o);const on=glow(k,'#ffd9a0',9,V(0,-.4,.4),.5),off=glow(k,'#35e0ff',1.6,V(0,0,.4),.6);
     const cone=new THREE.Mesh(new THREE.PlaneGeometry(8,6),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;void main(){float t=1.-vUv.y,w=.07+t*.43,d=abs(vUv.x-.5)/w;gl_FragColor=vec4(vec3(1.,.82,.55)*smoothstep(1.,.2,d)*pow(vUv.y,1.3)*.38,1.);}'}));cone.position.set(0,-3,.2);k.add(cone);root.add(k);
     return{x,y,k,set(v){o.material=bulbM[v?1:0];on.visible=cone.visible=v;off.visible=!v}}});
  // the beam of your flashlight
  const beam=new THREE.Mesh(new THREE.PlaneGeometry(10,5.6),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;uniform float t;'+NOISE+'void main(){float x=vUv.x,w=.015+x*.46,d=abs(vUv.y-.5)/w,n=fbm(vec3(vUv*vec2(9.,5.)-vec2(t*.5,0.),t*.2));gl_FragColor=vec4(vec3(.72,.86,1.)*smoothstep(1.,.1,d)*pow(1.-x,1.5)*(.18+.3*n),1.);}'}));beam.geometry.translate(5,0,0);beam.renderOrder=8;root.add(beam);
  return{root,lamps,beam,follow(x,y,t=0){beam.material.uniforms.t.value=t%500;for(const c of chunks)c.g.visible=x>c.x0&&x<c.x1&&y>c.y0&&y<c.y1;lamps.forEach(l=>l.k.visible=Math.abs(l.x-x)<15&&Math.abs(l.y-y)<14)}}}
// flashlight, a faint glow around the hero, and the nearest lamp. Only the dark stage switches these on
export function darkLights(scene){const spot=new THREE.SpotLight('#dbe9ff',0,26,.42,.7,1.1),halo=new THREE.PointLight('#9fc0ff',0,7,1.5),area=new THREE.PointLight('#ffd2a0',0,22,1.25),all=[spot,halo,area];scene.add(spot,spot.target,halo,area);let k=0;
  return{on(v){all.forEach(l=>l.visible=!!v)},set(P,ang,lamp,live,dt){halo.position.set(P.x,P.y+1.5,2.4);halo.intensity=live?9:0;const c=Math.cos(ang),s=Math.sin(ang);spot.position.set(P.x+c*.4,P.y+1.35+s*.4,3.4);spot.target.position.set(P.x+c*7,P.y+1.2+s*7,-2.4);spot.intensity=live?95:0;
     if(lamp){area.position.set(lamp.x,lamp.y-.3,2);k+=((lamp.i??95)-k)*Math.min(1,dt*7)}else k*=Math.exp(-dt*7);area.intensity=k}}}
// a thin runner that only moves while it is out of the light
export function makeStalker(){opt.local=true;const g=new THREE.Group(),b=new THREE.Group(),S=mat('#4a5262',{rough:.3,metal:.3,grime:.7,scale:3,rim:1.2}),F=mat('#5b2a50',{rough:.35,grime:.6,scale:4,rim:1}),bone=mat('#d8c8a4',{rough:.5,grime:.5});
  limb(b,S,V(-.12,.95),V(.18,1.5),.13,.17,.2);limb(b,F,V(.2,1.55),V(.42,1.66),.1,.09);ball(b,S,.17,V(.52,1.7),1.5,.8,.8);for(let i=0;i<4;i++)limb(b,bone,V(-.05+i*.08,1.12+i*.14,0),V(-.34+i*.06,1.3+i*.15,0),.05,.006);for(const s of[1,-1])limb(b,bone,V(.66,1.62,.07*s),V(.86,1.55,.04*s),.03,.004);
  const k=bake(b);g.add(k);const eyes=[1,-1].map(s=>{const o=new THREE.Mesh(new THREE.SphereGeometry(.045,10,8),new THREE.MeshBasicMaterial({color:new THREE.Color(3,.4,1.5)}));o.position.set(.68,1.75,.1*s);k.add(o);return o});glow(k,'#ff2d8a',.7,V(.75,1.75,.25),.7);
  const seg=(m,a,b,r,q)=>{const t=new THREE.Group();limb(t,m,a,b,r,q,.2);return bake(t)},legs=[0,1].map(i=>{const h=new THREE.Group(),n=new THREE.Group();h.position.set(-.1,.98,i?.12:-.12);h.add(seg(F,V(0,0),V(.06,-.5),.09,.06));n.position.set(.06,-.5,0);n.add(seg(S,V(0,0),V(-.04,-.5),.06,.03));h.add(n);g.add(h);return[h,n]}),arms=[0,1].map(i=>{const h=new THREE.Group();h.position.set(.16,1.45,i?.2:-.2);h.add(seg(S,V(0,0),V(.34,-.3),.06,.045),seg(bone,V(.34,-.3),V(.86,-.12),.05,.004));g.add(h);return h});opt.local=false;let ph=Math.random()*6;
  g.userData.anim=(dt,vx,e)=>{const run=Math.min(1,Math.abs(vx)/3);ph+=dt*Math.abs(vx)*2.2;legs.forEach(([h,n],i)=>{const q=ph+i*Math.PI;h.rotation.z=Math.sin(q)*.95*run+.12;n.rotation.z=-(.25+Math.max(0,Math.cos(q))*1.2*run)});arms.forEach((h,i)=>h.rotation.z=run?Math.sin(ph+i*Math.PI)*.8:.75+.05*Math.sin(e.t*20+i));k.rotation.z=-.18*run+(run?0:.12)};return g}
// one of the two hunters: a big biomechanical cat
export function makeHunter(c,hex){opt.local=true;const g=new THREE.Group(),b=new THREE.Group(),A=mat(hex,{metal:.6,rough:.32,grime:.8,scale:1.8,rim:1.2}),D=mat('#23262f',{metal:.5,rough:.45,grime:.7,scale:2,rim:1}),F=mat('#5a2560',{rough:.35,grime:.6,scale:3,rim:1}),bone=mat('#e0d0a8',{rough:.45,grime:.5,rim:.8}),E=mat('#100818',{glow:c,gi:3});
  limb(b,F,V(-1.05,1.15),V(.75,1.3),.34,.42,.05);limb(b,A,V(.1,1.42),V(.85,1.48),.36,.34,.1);limb(b,A,V(-1.1,1.3),V(-.6,1.36),.3,.3,.1);for(let i=0;i<6;i++)limb(b,bone,V(-.95+i*.32,1.55+.05*Math.sin(i),0),V(-1.3+i*.32,2+.1*Math.sin(i*2),0),.08,.006);for(const z of[.33,-.33])box(b,E,1.3,.07,.06,V(-.1,1.35,z*1.12),.06,.02);
  limb(b,F,V(.8,1.5),V(1.2,1.72),.24,.2);limb(b,A,V(1.15,1.78),V(1.75,1.6),.25,.12,.1);limb(b,D,V(1.2,1.55),V(1.65,1.38),.13,.07);for(const s of[1,-1]){limb(b,A,V(1.15,1.95,.14*s),V(.8,2.35,.24*s),.09,.01);for(let i=0;i<3;i++)limb(b,bone,V(1.45+i*.12,1.52,.09*s),V(1.48+i*.12,1.36,.09*s),.025,.003);ball(b,E,.07,V(1.45,1.8,.15*s),1.5,.7,.7)}
  tube(b,F,[V(-1.1,1.25),V(-1.6,1.5),V(-2.1,1.35),V(-2.5,1.75)],.13,.05,26,8,.12);limb(b,bone,V(-2.45,1.7),V(-2.95,2.3),.11,.005);const k=bake(b);g.add(k);const eg=glow(g,c,1.7,V(1.55,1.8,.5),.8);
  const seg=(m,a,b,r,q)=>{const t=new THREE.Group();limb(t,m,a,b,r,q,.25);return bake(t)};const legs=[[.65,1.25,.3],[.65,1.25,-.3],[-.95,1.15,.28],[-.95,1.15,-.28]].map(([x,y,z],i)=>{const h=new THREE.Group(),n=new THREE.Group(),s=i<2?1:-1;h.position.set(x,y,z);h.add(seg(A,V(0,0),V(.1*s,-.6),.19,.12));n.position.set(.1*s,-.6,0);n.add(seg(D,V(0,0),V(-.06*s,-.5),.11,.07),seg(bone,V(-.06*s,-.5),V(.22,-.6),.07,.01));h.add(n);g.add(h);return[h,n]});opt.local=false;let ph=0;
  g.userData={body:k,legs,eg,anim(dt,v,air,crouch){ph+=dt*Math.min(16,Math.abs(v)*1.5);const run=Math.min(1,Math.abs(v)/3);legs.forEach(([h,n],i)=>{const q=ph+(i%2)*.7+(i>1?2.6:0);const a=air?(i<2?.9:-.9):Math.sin(q)*.75*run+(crouch?(i<2?.5:-.5):0);h.rotation.z+=(a-h.rotation.z)*Math.min(1,dt*20);n.rotation.z=air?0:-Math.max(0,Math.cos(q))*.9*run-(crouch?.7*(i<2?1:-1):0)});k.position.y=crouch?-.25:Math.abs(Math.sin(ph))*.06*run},hide(v){k.visible=!v;legs.forEach(([h])=>h.visible=!v)}};return g}
