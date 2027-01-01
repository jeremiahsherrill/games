// Stage 4, the Canopy: two climbs through giant trees, joined by branches.
import {THREE,V,opt,R,rr,seed,mat,mesh,box,ball,cyl,tube,limb,glow,mist,shaderPlane} from './kit.js';
import * as W from './world.js';
import {bake,makeCrawler} from './rig.js';
const B=24,C=48; // height of the second and third levels
export const CANOPY={name:'the Canopy',short:'Canopy',cleared:'Canopy cleared',end:160,
 ground:[[-9,14,0],[16.4,38,-.3],[40.4,57.3,0],[53.6,70,B],[72.6,84,B],[96,115.3,B],[111.6,128,C],[130.4,146,C],[148.6,166,C]],
 plats:[[6,10,2.5],[20,24,2.2],[29,33,2.2],
  // first climb
  [44,47.6,2.4],[50,54.4,4.6],[42.8,46,6.9],[46.8,50.4,9.2],[51.4,55.8,11.5],[45.8,49.6,13.7],[42.4,45.2,15.9],[46.6,50.2,18.1],[51,54.2,20.3],[48.4,51.4,22.3],
  [62,66,B+2.6],[75,79,B+2.4],
  // second climb
  [102,105.4,26.2],[107.6,111,28.4],[112,115,30.6],[106.4,110.2,32.8],[101.2,105,35],[107,110,37.2],[111.4,114.8,39.4],[105.2,109,41.6],[100.9,104,43.7],[105.8,109.2,45.9],
  [119,123,C+2.5],[133.4,137.4,C+2.6],[139.6,143,C+2.4],[151.4,155,C+2.7],[160,163.6,C+2.7]],
 movers:[],crumble:[85.4,87.5,89.6,91.7,93.8].map((x,i)=>[x,B+(i%2?.2:-.15)]),
 checks:[-4,17.6,41.6,59.4,73.8,97.4,117,131.6,149.8],
 // solid trunks: [x0, x1, y0, y1]
 walls:[[57.3,59.2,-9,B-.15],[39.2,41,5,31],[115.3,117.2,15,C-.15],[98,99.9,B+5,55]],
 climbs:[{x0:41.2,x1:57.3,y0:0,top:B,cam:49.3},{x0:100,x1:115.3,y0:B,top:C,cam:107.6}],
 chase:{up:true,x0:99.9,x1:115.3,at:B+5.5,to:C,speed:.95},
 // mushrooms that throw you upward: [x, y, speed]
 springs:[[26.4,-.3,21],[43,0,24.4],[54.8,11.5,23],[113.4,B,24.4],[102,35,24],[125,C,21],[145,C,21]],
 // thorn walls: [x, floor]
 vines:[[36,-.3],[81.6,B],[127,C],[139,C]],
 spawns:[ // [type, x, y]
  ['crawler',11,0],['husk',12.5,0],['turret',8,2.5],['gnat',20,5],['gnat',21,4.4],['husk',24,-.3],['dangler',28,6],['shield',31,-.3],['gnat',34,5],['gnat',35,4.4],['turret',31,2.2],['spitter',37.6,-.3],
  ['crawler',52,0],['turret',52.4,4.6],['gnat',46,12],['gnat',50,13],['turret',54,11.5],['dangler',48,19],['husk',47,13.7],['spitter',43.4,15.9],['drone',50,24],['gnat',46,26],['gnat',53,27],['husk',52.6,20.3],
  ['shield',64,B],['turret',64,B+2.6],['dangler',60.5,B+6],['husk',68,B],['gnat',70,29],['gnat',71,28.4],['gnat',72,29.2],['spitter',77,B+2.4],['husk',79,B],['crawler',83,B],['drone',88,B+5],['drone',92,B+5.4],['gnat',92,29],['gnat',93,28.4],
  ['shield',101,B],['crawler',106,B],['turret',109.6,28.4],['dangler',104,34],['husk',108,32.8],['gnat',104,38],['gnat',110,39],['spitter',108.6,37.2],['turret',113,39.4],['dangler',107,47],['drone',108,48],['gnat',103,50],['gnat',111,50],['shield',119,C],['husk',102.4,43.7],
  ['husk',120,C],['spitter',121,C+2.5],['shield',123,C],['dangler',124.6,C+6],['crawler',129.6,C+2],['gnat',131,53],['gnat',132,52.4],['turret',135.4,C+2.6],['husk',136,C],['shield',137.4,C],['spitter',141.4,C+2.4],['dangler',143,C+6],['crawler',144,C],['drone',144,C+5]],
 pickups:[['spread',8,3.6],['flame',28,.7],['health',26.4,5],['homing',44,8],['health',53.4,12.6],['flame',47.6,19.2],['laser',64,B+3.7],['flame',77,B+3.5],['health',74,B+.9],['health',113.4,31.8],['spread',103,36.2],['homing',113,40.6],['flame',121,C+3.6],['health',125,C+5],['laser',135.4,C+3.8],['health',149.4,C+.9]],
 barrels:[[13.4,0],[22.4,-.3],[69,B],[104.4,B],[118.4,C],[132.4,C]],jets:[],
 arenas:[{kind:'queen',name:'The Hive Queen',ox:157.3,oy:C,at:151,min:149.2,max:165.4,cam:157.4,back:150.2,far:25,cy:3.4}],
 base:(x,y)=>x>115.3||x>100&&y>C-1?C:x>57.3||x>41&&y>B-1?B:0,
 fog:['#5d8f78',24,88],rim:['#ffd98a',.45,.75,-.3],sun:['#ffe2a0',3.3,8,22,-3],sky:['#7fd6b0','#2c3a2a',1.75],fill:['#c8ffe0',.8,-5,4,14],build};
function build(){seed(51);const L=CANOPY,root=new THREE.Group(),chunks=[];
  const bark=mat('#6b4e38',{rough:.8,grime:1,scale:.9,moss:'#3f7d2c',rim:.6}),m=W.G.m={...W.M(),conc:bark,grass:mat('#5aa83c',{dbl:1,grime:.5,rim:.8,scale:.7}),leaf:mat('#3f9a4c',{dbl:1,grime:.4,rim:.8,rough:.5}),leafP:mat('#b8862c',{dbl:1,grime:.4,rim:.8,rough:.5})};
  const trunk=mat('#5a4232',{rough:.85,grime:1,scale:.55,moss:'#376f2c',rim:.7}),far=mat('#3f6a58',{rough:.9,grime:.6,scale:.3,rim:.9}),far2=mat('#6d9a78',{rough:.9,grime:.4,scale:.3,rim:.6}),lf=mat('#4c9a4a',{dbl:1,rough:.6,rim:.9}),lg=mat('#a9b04a',{dbl:1,rough:.6,rim:.9}),teal=mat('#06302c',{glow:'#3affd0',gi:1.8}),cap=mat('#2a7f8c',{rough:.4,grime:.5,scale:3,rim:1});
  const chunk=(a,b,fn,o={})=>{const g=new THREE.Group();W.into(g);fn(g);const k=bake(g,{shadow:!o.flat});if(o.flat)k.traverse(q=>{q.castShadow=false});root.add(k);chunks.push({g:k,x0:a-(o.pad||10),x1:b+(o.pad||10),y0:o.y0??-99,y1:o.y1??999})};
  const near=y=>({y0:y-13,y1:y+13});
  const shroom=(g,x,y,z,s)=>{cyl(g,mat('#d8cfae',{rough:.6,grime:.6}),V(x,y-.05,z),V(x+.04*s,y+.5*s,z),.07*s,.05*s);const c=ball(g,teal,.26*s,V(x+.04*s,y+.5*s,z),1,.5,1);return c};
  L.ground.forEach(([a,b,y])=>{for(let x=a;x<b-.1;){const e=b-x<13?b:x+9,x0=x;chunk(x0,e,g=>{W.platform(x0,e,y,3,.6,{g:95,bare:true});tube(g,trunk,[V(x0-.4,y-1.1,-.1),V((x0+e)/2-1,y-1.35,.2),V((x0+e)/2+2,y-1.05,-.1),V(e+.4,y-1.2,0)],.78,.62,50,14,.08);
      for(let q=0;q<3;q++){const p=rr(x0+1,e-1);tube(g,trunk,[V(p,y-1.3,-.3),V(p+rr(-1,1),y-3,-.8),V(p+rr(-2,2),y-6.5,-1.6)],.3,.06,24,8,.12)}
      for(let i=0;i<3;i++)W.fern(g,R()<.7?m.leaf:m.leafP,V(rr(x0+.6,e-.6),y,-1.15),12,rr(.9,1.6));for(let i=0;i<3;i++)shroom(g,rr(x0+.5,e-.5),y,rr(-1.3,-.8),rr(.7,1.5));glow(g,'#3affd0',2.2,V((x0+e)/2,y+.4,-.9),.25)},near(y));x=e}});
  L.plats.forEach(([a,b,y])=>chunk(a,b,g=>{W.platform(a,b,y,2.2,.32,{g:75,bare:true});const s=R()<.5?-1:1,c=(a+b)/2;tube(g,trunk,[V(c-s*(b-a)/2,y-.45,.1),V(c,y-.62,0),V(c+s*(b-a)*.45,y-.8,-.8),V(c+s*(b-a)*.6,y-2,-3.4)],.28,.42,36,12,.1);shroom(g,c+s*.8,y-.55,.95,.9)},near(y)));
  // trunks that close in the climbs; the tall ones carry the next level
  L.walls.forEach(([a,b,y0,y1],i)=>chunk(a,b,g=>{const c=i%2?a-1.1:b+1.3,h=y1-y0,o=tube(g,trunk,[V(c,y0,-.2),V(c+(i%2?-.1:.1),y0+h*.33,-.2),V(c,y0+h*.66,-.2),V(c,y1-.35,-.2)],Math.abs(c-(i%2?b:a)),Math.abs(c-(i%2?b:a)),120,26,.01);
     for(let y=y0+2;y<y1-1;y+=2.7){const s=i%2?b:a,d=i%2?1:-1;ball(g,cap,rr(.35,.6),V(s-d*.12,y+rr(-.5,.5),rr(.5,1.4)),1.1,.35,1);if(R()<.5)glow(g,'#3affd0',1.5,V(s-d*.1,y,1.5),.35)}},{pad:12}));
  // springs and thorn walls move or vanish, so they stay separate
  const springs=L.springs.map(([x,y])=>{opt.local=true;const g=new THREE.Group();limb(g,mat('#e2d8b4',{rough:.6,grime:.6,scale:3}),V(0,-.05),V(0,.42),.26,.2,.1);ball(g,mat('#e0532f',{rough:.35,grime:.5,scale:3,rim:1}),.78,V(0,.42),1,.42,.85);for(let i=0;i<9;i++){const a=i*2.4,r=.2+.42*(i/9);ball(g,mat('#fff0c0',{glow:'#ffd27a',gi:1.3}),.07+.04*(i%3),V(Math.cos(a)*r,.72-r*r*.32,Math.sin(a)*r*.85),1,.5,1)}opt.local=false;const k=bake(g);k.position.set(x,y,.1);root.add(k);return k});
  const vines=L.vines.map(([x,y])=>{opt.local=true;const g=new THREE.Group(),th=mat('#54315c',{rough:.45,grime:.7,scale:1.5,rim:1}),bone=mat('#d9c39a',{rough:.5,grime:.5,rim:.6});
     for(let i=0;i<9;i++){const z=rr(-1.1,1.2),q=rr(0,6);tube(g,th,[0,1,2,3,4,5].map(k=>V(Math.sin(k*1.7+q)*.42,k*1.5-.1,z+Math.cos(k*1.4+q)*.4)),.17,.12,60,9,.15)}
     for(let i=0;i<46;i++){const p=V(rr(-.45,.45),rr(.1,7.2),rr(-.6,1.5)),d=V(rr(-1,1),rr(-.4,.6),rr(-.2,1)).normalize();limb(g,bone,p,p.clone().addScaledVector(d,rr(.25,.45)),.055,.004)}for(let i=0;i<6;i++){const p=V(rr(-.4,.4),.7+i*1.15,1.35);ball(g,m.podg,.12,p);glow(g,'#ff2d8a',1,p.clone().add(V(0,0,.15)),.5)}
     opt.local=false;const k=bake(g);k.position.set(x,y,0);root.add(k);return k});
  // the forest behind
  for(let i=0;i<17;i++){const x=-14+i*11.5+rr(-2,2),z=rr(-13,-8),r=rr(1.1,2);chunk(x,x,g=>{tube(g,trunk,[V(x,-14,z),V(x+rr(-.8,.8),10,z),V(x+rr(-.8,.8),34,z),V(x+rr(-.8,.8),70,z)],r*1.25,r*.8,90,16,.05);for(let y=-4+rr(0,4);y<62;y+=rr(5,8)){const s=R()<.5?-1:1,L1=rr(3,6),q=V(x+s*L1,y+rr(1,2.4),z+rr(-1,2));tube(g,trunk,[V(x,y,z),V(x+s*L1*.5,y+.5,z+.4),q],r*.32,.07,24,9,.08);W.leaves(g,R()<.7?lf:lg,58,W.leafGeo(.38,1),o=>{const a=rr(0,6.28),h=rr(-.6,1.2),k=rr(.4,1.5);o.position.copy(q).add(V(Math.cos(a)*Math.cos(h)*k*1.4,Math.sin(h)*k*.8,Math.sin(a)*Math.cos(h)*k));o.rotation.set(rr(.6,2.2),a,rr(-.6,.6),'YXZ');o.scale.setScalar(rr(.7,1.3))});if(R()<.6)shroom(g,x+s*r*.8,y-1.6,z+r*.7,rr(1.6,2.6))}},{flat:true,pad:16})}
  for(let i=0;i<20;i++){const x=-26+i*11+rr(-3,3),z=rr(-34,-22),r=rr(1.6,3.4);chunk(x,x,g=>tube(g,far,[V(x,-20,z),V(x+rr(-1,1),20,z),V(x+rr(-1.5,1.5),75,z)],r*1.2,r*.8,30,14,.04),{flat:true,pad:26})}
  for(let i=0;i<12;i++){const x=-30+i*20+rr(-4,4);chunk(x,x,g=>tube(g,far2,[V(x,-26,-52),V(x+rr(-2,2),20,-52),V(x+rr(-2,2),84,-52)],rr(3,5),rr(2.6,4),20,12,.03),{flat:true,pad:42})}
  const dark=new THREE.MeshBasicMaterial({color:'#07140f',side:THREE.DoubleSide});
  for(let i=0;i<22;i++){const x=-6+i*8+rr(-2,2),y=L.base(x,99);chunk(x,x,g=>W.leaves(g,dark,10,W.leafGeo(.5,2.1),o=>{o.position.set(x,y-4.2,4.2);o.rotation.set(rr(.1,.5),0,rr(-1.1,1.1),'ZYX');o.scale.setScalar(rr(.4,.8))}),{flat:true,pad:4,...near(y)})}
  const back=new THREE.Group();root.add(back);W.into(back);
  const sky=shaderPlane(back,190,110,V(0,4,-75),`uniform vec3 a,b,c;uniform float h;void main(){vec2 p=(vUv-.5)*vec2(190.,110.);vec3 k=mix(c,b,smoothstep(.3,.5,vUv.y));k=mix(k,a,smoothstep(.5,.75,vUv.y));float n=fbm(vec3(p*.09+vec2(0.,h*.05),3.)),d=length(p-vec2(16.,17.));k+=vec3(1.,.82,.45)*.6*exp(-d*.05);k*=.72+.55*n;gl_FragColor=vec4(k,1.);}`,{a:{value:new THREE.Color('#e8e2a0')},b:{value:new THREE.Color('#8fc79a')},c:{value:new THREE.Color('#2f6d62')},h:{value:0}});
  mist(back,130,26,V(0,-2,-44),'#bfe6b0',.6,1);mist(back,90,16,V(0,-3,-17),'#8fd0a8',.5,4);mist(back,50,7,V(0,-3.6,2.4),'#5fae8c',.35,8);W.rays('#ffe9a8',.75,3,6,-.5);W.rays('#fff2c0',.4,-4,7,-.42,20,30,-12);
  return{root,springs,vines,follow(x,y){back.position.set(x,y-2.4,0);sky.material.uniforms.h.value=y;for(const c of chunks)c.g.visible=x>c.x0&&x<c.x1&&y>c.y0&&y<c.y1;springs.forEach((k,i)=>k.visible=Math.abs(k.position.x-x)<13&&Math.abs(k.position.y-y)<11)}}}
// a spider that waits above on a thread
export function makeDangler(){const g=new THREE.Group(),c=makeCrawler(),t=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,1,5),new THREE.MeshBasicMaterial({color:'#e9ffe8'}));c.scale.set(.85,-.85,.85);c.position.y=.75;g.add(c,t);g.userData.anim=(dt,vx,e)=>{c.userData.anim(dt,e.drop?6:1.2);const l=Math.max(.1,e.top-e.y);t.scale.y=l;t.position.y=.6+l/2};return g}
// the Hive Queen, facing left
export function makeQueen(){opt.local=true;const g=new THREE.Group(),sh=mat('#3a2a52',{metal:.45,rough:.35,grime:.8,scale:1.8,rim:1}),am=mat('#c9862a',{rough:.35,grime:.7,scale:1.6,rim:1}),bone=mat('#e0cb9c',{rough:.45,grime:.5,rim:.7}),fl=mat('#5a2560',{rough:.35,grime:.6,scale:3,rim:1}),pk=mat('#30001a',{glow:'#ff2d8a',gi:2.6}),hot=mat('#2a1500',{glow:'#ffb52e',gi:1.5});
  ball(g,sh,.95,V(0,0),1.15,1,1);for(let i=0;i<5;i++)limb(g,bone,V(-.6+i*.35,.75,0),V(-.5+i*.42,1.35+.2*Math.sin(i*1.3),0),.13,.01);
  // abdomen: ringed, with light showing between the plates
  for(let i=0;i<6;i++){const t=i/5,x=1.2+i*.62,y=-.15-t*t*1.5,r=.95*Math.sin(.75+t*2)+.12;ball(g,i%2?am:sh,r,V(x,y),.62,1,1);if(i<5){const o=ball(g,hot,r*.86,V(x+.31,y-.08-t*.12),.45,1,1)}}limb(g,bone,V(4.4,-1.7),V(5.3,-2.7),.2,.01,.1);
  // head and jaws
  ball(g,sh,.62,V(-1.35,.1),1.1,.95,1);for(const s of[1,-1]){ball(g,pk,.24,V(-1.62,.28,.4*s),1,1.3,.7);tube(g,bone,[V(-1.75,-.2,.25*s),V(-2.35,-.35,.38*s),V(-2.6,-.85,.12*s)],.13,.015,18,8);tube(g,fl,[V(-1.5,.6,.2*s),V(-2,1.35,.35*s),V(-2.7,1.5,.45*s)],.05,.02,16,6);ball(g,pk,.08,V(-2.7,1.5,.45*s))}
  for(let i=0;i<5;i++)limb(g,am,V(-1.3+i*.16,.62,-.4+i*.2),V(-1.2+i*.2,1.2,-.6+i*.3),.09,.008);
  for(const s of[1,-1])for(let i=0;i<3;i++){const x=-.55+i*.55;tube(g,sh,[V(x,-.6,.5*s),V(x-.5+i*.3,-1.25,.95*s),V(x-.4+i*.4,-2.1,.75*s),V(x-.75+i*.5,-2.7,.8*s)],.14,.03,24,8,.12)}
  const b=bake(g);opt.local=false;
  // wings
  const wg=(()=>{const q=W.leafGeo(1.3,4.4);return q})(),wm=new THREE.MeshBasicMaterial({color:new THREE.Color(1.25,.85,.35),transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false}),wings=[];for(const s of[1,-1])for(let i=0;i<2;i++){const h=new THREE.Group(),w=new THREE.Mesh(wg,wm);h.position.set(.1+i*.45,.7,.35*s);w.rotation.set(.35*s,0,-.75-i*.4);h.add(w);b.add(h);wings.push([h,s])}
  const em=new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,.35,1.3)}),part=(m,r,p,sy=1)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,24,18),m);o.position.copy(p);o.scale.set(1,sy,.8);b.add(o);return o};
  const eyes=[V(.1,.55,.75),V(1.55,.75,.6)].map(p=>[part(em,.38,p),glow(b,'#ff2d8a',2.3,p.clone().add(V(0,0,.4)),.7)]),core=part(new THREE.MeshBasicMaterial({color:new THREE.Color(3,1.6,.35)}),.78,V(2.5,-.55,.55)),coreGlow=glow(b,'#ffb52e',5,V(2.5,-.55,1.2),.75);
  b.userData={eyes,core,coreGlow,wings};return b}
export function makeEgg(){const g=new THREE.Group();opt.local=true;const q=new THREE.Group();ball(q,mat('#e8d7a0',{rough:.4,grime:.5,scale:3,rim:1}),.36,V(0,.4),1,1.2,1);for(let i=0;i<5;i++)ball(q,mat('#30001a',{glow:'#ff2d8a',gi:2.4}),.07,V(Math.cos(i*2)*.27,.3+i*.09,.2));opt.local=false;const k=bake(q);g.add(k);g.userData.anim=(dt,vx,e)=>{const a=e.set?Math.sin(e.t*(8+e.t*9))*.05*e.t:0;k.rotation.z=a;k.scale.setScalar(1+(e.set?e.t*.06:0))};return g}
