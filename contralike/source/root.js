// Stage 6, the Root: inside the machine. Bright fields turn gravity over and you run along the ceiling.
import {THREE,V,opt,R,rr,seed,mat,mesh,box,ball,cyl,tube,limb,glow,mist,shaderPlane,NOISE} from './kit.js';
import * as W from './world.js';
import {bake} from './rig.js';
const C=34,H=7; // floor height of the upper hall, and how far the ceiling is above a floor
export const ROOT={name:'the Root',short:'Root',cleared:'The machine is dead',end:209,hall:true,
 ground:[[-9,20.4,0],[35,52.4,0],[78,90,0],[93,126,0],[124,146.4,C],[148.6,154,C],[156.6,164,C],[166.6,196,C],[196,222,C]],
 // ceilings you can stand on while gravity is turned over: [x0, x1, height]
 roofs:[[17,38,H],[49,60,H],[62.8,69.4,H],[72.2,81,H],[81,85,H],[87.6,99,H],[101.6,108,H],[108,133,C+H],[144,151,C+H],[153.4,160.4,C+H],[163,174,C+H],[196,222,C+H]],
 // gravity fields: [x0, x1, y0, y1, seconds per cycle, offset]. No cycle means always turned over
 flips:[[19.8,35.6,-9,9],[51.8,78.4,-9,9],[82,103,-9,9,5.6,0],[110.2,125,-3,C+9],[147,171,C-9,C+9,4.8,1]],
 spikes:[[26.4,28.6,H-.6,H],[66,67.4,H-.6,H],[42,43.6,0,.6],[96.4,97.8,0,.6],[110,114.6,9.4,10],[117.6,124,15.2,15.8],[110,118.6,21,21.6],[116.4,124,26.8,27.4],[129,130.6,C+H-.6,C+H],[158.6,160,C,C+.6],[182,183.6,C,C+.6]],
 plats:[[10,14,2.5],[43.6,47.6,2.6],[105,107.6,2.4],[132,136,C+2.5],[138.6,142.6,C+2.6],[175.6,179.6,C+2.5],[186,190,C+2.6]],
 movers:[],crumble:[],checks:[-4,36.4,79.4,105,126.4,150.4,173,198],
 walls:[[108,110,5.4,C+H],[124,126.4,H,C-.7]],
 climbs:[{x0:110,x1:124,y0:0,top:C+1,cam:117}],
 lifts:[[108,126]],
 spawns:[ // [type, x, y, on the ceiling]
  ['husk',8,0],['turret',12,2.5],['orb',16,3.4],['crawler',19,0],
  ['turret',31,H,1],['orb',33,3],['husk',36.5,H,1],
  ['husk',40,0],['spitter',45.6,2.6],['orb',47,4.6],['shield',50,0],['crawler',51.4,0],
  ['husk',57,H,1],['crawler',64,H,1],['turret',68.4,H,1],['orb',71,3.6],['husk',75,H,1],['crawler',77,H,1],['drone',62,4],
  ['shield',86,0],['turret',89,H,1],['orb',91,3.4],['husk',95,0],['husk',98,H,1],['gnat',100,4],['gnat',101,3.4],
  ['spitter',106.4,2.4],['orb',113,13],['orb',121,19],['gnat',118,24],['gnat',116,25],['orb',114,29.6],
  ['shield',131,C],['spitter',134,C+2.5],['crawler',137,C],['turret',140.6,C+2.6],['shield',143,C],['orb',141,C+5],['crawler',145,C],
  ['turret',150,C+H,1],['husk',157.6,C],['orb',155,C+3.4],['husk',158,C+H,1],['turret',163,C],['orb',165,C+3.4],['gnat',166,C+4],['husk',169,C],
  ['spitter',177.6,C+2.5],['shield',179,C],['crawler',181,C],['orb',185,C+4],['turret',188,C+2.6],['shield',190,C],['husk',192,C],['orb',193,C+4.4]],
 pickups:[['spread',12,3.6],['health',37.4,.9],['laser',45.6,3.7],['flame',58.4,4.9],['health',79.6,.9],['homing',88,.9],['health',106.4,3.5],['health',117,17.6],['spread',127.4,C+.9],['laser',134,C+3.6],['health',140.6,C+3.7],['homing',168,C+.9],['flame',177.6,C+3.6],['health',188,C+3.7],['health',199.4,C+.9]],
 barrels:[[48.6,0],[95,0],[135.6,C],[180.4,C],[191.6,C]],jets:[],
 arenas:[{kind:'core',name:'The Root',ox:209,oy:C,at:200.2,min:197.4,max:220.6,cam:209,back:199,far:26.5,cy:3.2}],
 base:(x,y)=>x<108?0:x<124?(y>C-1.5?C:0):x<127&&y<C-3?0:C,
 fog:['#0c1c24',24,72],rim:['#ffc070',.55,.7,-.3],sun:['#ffdcb0',2.7,-6,18,11],sky:['#4a96a8','#3a1530',1.1],fill:['#58d8e8',.8,8,4,12],build};
function build(){seed(66);const L=ROOT,root=new THREE.Group(),chunks=[];
  const m=W.G.m={...W.M(),conc:mat('#58707a',{rough:.4,metal:.45,grime:.9,scale:1,panel:.8,rim:.7}),steel:mat('#a8683a',{metal:.7,rough:.35,grime:.9,scale:1.3,rim:.8}),grass:mat('#b0583a',{dbl:1,grime:.6,rim:.6,scale:.7}),leaf:mat('#8a3f6a',{dbl:1,grime:.5,rim:.6,rough:.5})};
  const bone=mat('#cbb890',{rough:.45,grime:.9,scale:1.1,rim:.7}),flesh=mat('#5c2848',{rough:.3,grime:.8,scale:1.3,rim:1}),plate=mat('#31464f',{metal:.55,rough:.45,grime:1,scale:.7,panel:.5,rim:.5}),dark=mat('#18242b',{metal:.4,rough:.5,grime:.8,rim:.5}),gold=mat('#b0803c',{metal:.75,rough:.3,grime:.9,scale:1.2,rim:.8}),vein=mat('#201000',{glow:'#ffab45',gi:1.5}),hot=mat('#30001a',{glow:'#ff2d8a',gi:2.2});
  const chunk=(a,b,fn,o={})=>{const g=new THREE.Group();W.into(g);fn(g);const k=bake(g,{shadow:!o.flat});root.add(k);chunks.push({g:k,x0:a-(o.pad||11),x1:b+(o.pad||11),y0:o.y0??-999,y1:o.y1??999});return k};
  const near=(y,k=14)=>({y0:y-k,y1:y+k});
  const under=(g,a,e,y,s)=>{box(g,plate,e-a,1.5,2.7,V((a+e)/2,y-s*1.4,-.2),0,.1);for(let q=a+1;q<e;q+=2.6){limb(g,bone,V(q,y-s*.7,.9),V(q+.5,y-s*2.5,.5),.2,.07,.2);if(R()<.5)tube(g,vein,[V(q-1,y-s*1,1.17),V(q-.3,y-s*1.5,1.2),V(q+.6,y-s*1.2,1.2),V(q+1.3,y-s*1.8,1.17)],.045,.03,18,6)}};
  const slabs=(list,s)=>list.forEach(([a,b,y])=>{for(let x=a;x<b-.1;){const e=b-x<13?b:x+9,x0=x;chunk(x0,e,g=>{const f=new THREE.Group();f.position.y=y;f.scale.y=s;g.add(f);W.into(f);W.platform(x0,e,0,3,.6,{g:14,bare:true});W.into(g);under(g,x0,e,y,s)},near(y));x=e}});
  slabs(L.ground,1);slabs(L.roofs,-1);
  L.plats.forEach(([a,b,y])=>chunk(a,b,()=>W.platform(a,b,y,2.2,.3,{g:14}),near(y)));
  L.walls.forEach(([a,b,y0,y1])=>{for(let y=y0;y<y1;y+=4){const h=Math.min(4,y1-y);chunk(a,b,g=>{box(g,plate,b-a,h-.05,3.6,V((a+b)/2,y+h/2,-.1),0,.12);limb(g,bone,V(a+.1,y+.4,1.6),V(b-.1,y+h-.5,1.6),.2,.12,.2);tube(g,vein,[V(a+.4,y+.2,1.72),V((a+b)/2,y+h*.5,1.74),V(b-.4,y+h-.2,1.72)],.05,.04,16,6)},near(y,15))}});
  // thorns that burn to touch
  L.spikes.forEach(([a,b,y0,y1])=>chunk(a,b,g=>{const wide=b-a>4,up=L.roofs.some(r=>r[2]===y1&&a>r[0]&&b<r[1])?-1:1,y=up>0?y0:y1;if(wide){tube(g,flesh,[V(a,y0+.3),V(a+(b-a)*.3,y0+.42),V(a+(b-a)*.7,y0+.2),V(b,y0+.3)],.2,.13,30,10,.12)}else for(const z of[-.5,.5])tube(g,flesh,[V(a,y+up*.05,z),V((a+b)/2,y+up*.2,z),V(b,y+up*.05,z)],.1,.1,14,8,.1);
     for(let x=a+.15;x<b;x+=.28){const s=wide?(R()<.5?1:-1):up;limb(g,hot,V(x,wide?y0+.3:y,rr(-.5,.6)),V(x+rr(-.12,.12),wide?y0+.3+s*.42:y+up*.62,rr(-.4,.5)),.07,.006,.2)}glow(g,'#ff2d8a',wide?5:2.6,V((a+b)/2,(y0+y1)/2,.9),.3)},near(y0)));
  // the inside of the machine: ribs, rings and veins
  const back=(x,e,y)=>chunk(x,e,g=>{const w=e-x,c=(x+e)/2;box(g,plate,w,20,.8,V(c,y+3.5,-9),0,.05);tube(g,bone,[V(c,y-7,-5),V(c-.8,y-2,-7.4),V(c-1,y+3.5,-8),V(c-.8,y+9,-7.4),V(c,y+14,-5)],.62,.62,40,12,.06);
      for(let i=0;i<4;i++){const q=rr(x,e);tube(g,i%2?flesh:dark,[V(q,y-6,-6.6),V(q+rr(-1.5,1.5),y,-7.6),V(q+rr(-1.5,1.5),y+6,-7.6),V(q+rr(-1,1),y+13,-6.4)],rr(.12,.34),rr(.1,.2),34,9,.12)}
      for(let i=0;i<3;i++){const q=rr(x,e),r=rr(1,5);tube(g,vein,[V(q,y+r,-8.4),V(q+1.4,y+r+rr(-1,1),-8.3),V(q+2.6,y+r+rr(-1,1),-8.4)],.05,.03,16,6)}
      if(R()<.6){const q=c+rr(-1,1),r=rr(1.1,1.9),h=y+rr(2.2,4.6),t=mesh(new THREE.TorusGeometry(r,.2,10,40),gold,V(q,h,-7.6),g);for(let i=0;i<14;i++){const a=i/14*6.283;box(g,gold,.3,.26,.3,V(q+Math.cos(a)*(r+.24),h+Math.sin(a)*(r+.24),-7.6),a,.04)}ball(g,vein,r*.32,V(q,h,-7.6),1,1,.5);glow(g,'#ffab45',r*3,V(q,h,-7),.28);for(let i=0;i<5;i++){const a=i/5*6.283;limb(g,dark,V(q,h,-7.7),V(q+Math.cos(a)*r,h+Math.sin(a)*r,-7.7),.1,.07)}}},{flat:true,pad:15,...near(y+3,19)});
  for(let x=-24;x<108;x+=9)back(x,x+9,0);for(let x=122;x<240;x+=9)back(x,x+9,C);for(let y=0;y<C+8;y+=13)back(108,117,y),back(117,126,y);
  for(const[a,b,y]of[[-30,108,-7],[122,240,C-7]]){const g=new THREE.Group();W.into(g);mist(g,b-a,6,V((a+b)/2,y+1.5,1),'#ff8a4a',.35,a);mist(g,b-a,6,V((a+b)/2,y+18,-3),'#4ad0e0',.22,a+5);const k=bake(g,{shadow:false});root.add(k);chunks.push({g:k,x0:a-14,x1:b+14,y0:y-9,y1:y+28})}
  // the gravity fields. d is the pull: 1 is up, -1 is down. w flickers before a change
  const fields=L.flips.concat([[196,222,C-1,C+H+1]]).map(([a,b,y0,y1])=>{const o=shaderPlane(root,b-a,y1-y0,V((a+b)/2,(y0+y1)/2,-1.7),`uniform float t,d,w;uniform vec2 s;void main(){vec2 p=vUv*s;vec3 c=mix(vec3(1.,.55,.18),vec3(.2,.85,1.),step(0.,d));float col=floor(p.x*3.2),r=fract(sin(col*91.7)*437.5);float f=fract(p.y*.16-t*d*(.35+r*.5)+r*7.);float dx=abs(fract(p.x*3.2)-.5);float st=smoothstep(.16,.02,dx)*smoothstep(.0,.8,f)*smoothstep(1.,.93,f)*step(.45,r);float e=smoothstep(.22,.0,min(p.x,s.x-p.x));float n=fbm(vec3(p*.35,t*.3));float a=(.07+.1*n+st*.55+e*.55)*(1.+w*1.6*step(.5,fract(t*7.)));a*=smoothstep(0.,.1,vUv.y)*smoothstep(1.,.9,vUv.y);gl_FragColor=vec4(c*a*.62,1.);}`,{t:{value:0},d:{value:1},w:{value:0},s:{value:new THREE.Vector2(b-a,y1-y0)}},true);o.renderOrder=3;o.userData.box=[a,b,y0,y1];return o});
  fields[fields.length-1].visible=false;
  return{root,fields,follow(x,y,t=0){for(const c of chunks)c.g.visible=x>c.x0&&x<c.x1&&y>c.y0&&y<c.y1;for(const f of fields)f.material.uniforms.t.value=t%1000}}}
// a floating eye with one armour plate that circles it
export function makeOrb(){opt.local=true;const g=new THREE.Group(),b=new THREE.Group(),A=mat('#6b8794',{metal:.65,rough:.32,grime:.8,scale:2.4,rim:1.1}),F=mat('#5a2048',{rough:.35,grime:.6,scale:3,rim:1}),E=mat('#30001a',{glow:'#ff2d8a',gi:3});
  ball(b,F,.36,V(0,0));ball(b,E,.25,V(0,0,.27));glow(b,'#ff2d8a',1.3,V(0,0,.7),.6);for(let i=0;i<8;i++){const a=i/8*6.283;limb(b,A,V(Math.cos(a)*.3,Math.sin(a)*.3),V(Math.cos(a)*.52,Math.sin(a)*.52),.07,.01)}g.add(bake(b));
  const p=new THREE.Group(),n=new THREE.Group();for(let i=-3;i<=3;i++){const a=i*.3;box(p,A,.13,.3,.8,V(Math.cos(a)*.82,Math.sin(a)*.82),a,.04);box(p,mat('#002',{glow:'#5fc8ff',gi:2}),.03,.16,.5,V(Math.cos(a)*.9,Math.sin(a)*.9),a,.01)}n.add(bake(p));g.add(n);opt.local=false;for(const o of[g.children[0],n])o.position.y=.5;
  g.userData.anim=(dt,v,e)=>{n.rotation.z=e.ang??0;g.children[0].rotation.z+=dt*1.4};return g}
// the last boss: a heart in a cage, with three eyes in orbit
export function makeCore(){opt.local=true;const g=new THREE.Group(),b=new THREE.Group(),A=mat('#5d7a86',{metal:.65,rough:.32,grime:.9,scale:1.3,panel:1.1,rim:1.1}),G=mat('#b0803c',{metal:.75,rough:.3,grime:.8,scale:1.4,rim:1}),F=mat('#5a2048',{rough:.3,grime:.7,scale:2,rim:1}),bone=mat('#dcc89c',{rough:.45,grime:.6,rim:.8}),K=mat('#30001a',{glow:'#ff2d8a',gi:3});
  const s=new THREE.Group();for(let i=0;i<12;i++){const a=i/12*6.283;box(s,i%2?A:G,.62,.86,1.5,V(Math.cos(a)*1.62,Math.sin(a)*1.62),a,.12);limb(s,bone,V(Math.cos(a)*1.85,Math.sin(a)*1.85),V(Math.cos(a+.2)*2.35,Math.sin(a+.2)*2.35),.12,.01)}
  const t1=mesh(new THREE.TorusGeometry(1.32,.2,12,50),G,V(0,0,.5),s),shell=bake(s);g.add(shell);
  for(const q of[1,-1])for(let i=0;i<7;i++){const x=(i-3)*.45;tube(b,i%2?F:A,[V(x*.6,q*1.4,-.6),V(x*1.1,q*2.2,-.9),V(x*1.5+rr(-.3,.3),q*3,-1),V(x*2.4,q*3.9,-1)],.24,.13,26,10,.1)}ball(b,F,1.2,V(0,0,-.3));g.add(bake(b));
  const core=mesh(new THREE.SphereGeometry(.78,28,20),K,V(0,0,.55),g),coreGlow=glow(g,'#ff2d8a',4.6,V(0,0,1.4),.6),lid=new THREE.Group();for(let i=0;i<6;i++){const a=i/6*6.283;limb(lid,A,V(Math.cos(a)*1.15,Math.sin(a)*1.15,.8),V(Math.cos(a)*.12,Math.sin(a)*.12,1.35),.34,.14,.2)}const lids=bake(lid);g.add(lids);
  const eyes=[0,1,2].map(()=>{const n=new THREE.Group();ball(n,A,.5,V(0,0,-.16),1,1,.8);for(let i=0;i<6;i++){const a=i/6*6.283;limb(n,bone,V(Math.cos(a)*.4,Math.sin(a)*.4),V(Math.cos(a)*.74,Math.sin(a)*.74),.1,.01)}const k=bake(n);g.add(k);const e=mesh(new THREE.SphereGeometry(.34,20,14),K,V(0,0,.25),k),q=glow(k,'#ff2d8a',2,V(0,0,.8),.5);return[e,q,k]});opt.local=false;
  g.userData={eyes,core,coreGlow,shell,lids};return g}
