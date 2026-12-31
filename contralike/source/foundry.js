// Stage 2, the Foundry: layout, scenery and lighting.
import {THREE,V,opt,R,rr,seed,mat,mesh,box,ball,cyl,tube,glow,mist,shaderPlane,env,NOISE} from './kit.js';
import * as W from './world.js';
import {bake} from './rig.js';
import {makePlatform} from './stage.js';
const T=24; // floor height once you are out of the crucible
export const FOUNDRY={name:'the Foundry',short:'Foundry',cleared:'Foundry cleared',end:201,
 // ground slabs and jump-through platforms: [x0, x1, y]
 ground:[[-9,16,0],[18.6,32,0],[44.5,60,0],[62.8,75,-.4],[77.6,94,0],[90.6,108,T],[110.4,130,22.4],[132.6,143,T],[145.6,165,22.4],[179.5,190,T],[192.4,204,T]],
 plats:[[9,13,2.6],[20,24,2.5],[28,31.4,2.4],[46,50,2.6],[54,58,2.7],[65,70,2.2],
  // the climb
  [84,88,2.2],[89.4,93.6,4.4],[84.4,88,6.5],[79.6,83.4,8.7],[84.4,87.8,10.9],[89.2,93.4,13.1],[85,88.4,15.3],[80,84,17.4],[84.6,88,19.6],[88.4,91,21.8],
  [98.6,102.4,T+2.5],[113,117,24.6],[119.6,123.2,24.8],[125.6,129,24.6],[134.6,138.6,T+2.5],[147.6,151.2,24.6],[153.6,157.2,24.9],[159.6,163.2,24.6],[182,186,T+2.6],[194.2,197.6,T+2.7],[199.6,202.8,T+2.9]],
 // platforms that carry you: centre, width, how far they travel, seconds per trip
 movers:[{x:35.4,y:.1,w:3,dx:1.4,dy:0,per:4.4},{x:40.6,y:.9,w:3,dx:0,dy:1.2,per:3.8},{x:167.9,y:23.2,w:3,dx:1.2,dy:0,per:4},{x:172.3,y:23.7,w:2.8,dx:0,dy:1.2,per:3.6},{x:176.6,y:23.8,w:3,dx:1.1,dy:0,per:4.2}],
 crumble:[],
 checks:[-4,19.6,45.5,64,81,97.5,133.8,180.6,193.6],
 spawns:[ // [type, x, y]
  ['husk',12,0],['turret',11,2.6],['crawler',15,0],['ember',17.3,3],['shield',26,0],['husk',30,0],['drone',29,5],['ember',38.1,3.4],['gnat',40,5],['gnat',41,4.4],
  ['husk',49,0],['spitter',56,2.7],['crawler',57,0],['ember',61.4,3],['shield',68,-.4],['turret',67.6,2.2],['drone',70,5],['crawler',73,-.4],['crawler',74,-.4],
  ['crawler',90.6,4.4],['gnat',82,11],['gnat',88,12],['husk',91.4,13.1],['drone',86,18],['turret',82,17.4],
  ['husk',103,T],['shield',106,T],['ember',109.2,T+3],['turret',115,24.6],['husk',119,22.4],['gnat',121,28],['gnat',122,27.4],['spitter',127.4,24.6],['ember',131.3,T+3],
  ['shield',137,T],['drone',139,T+5],['husk',140,T],['crawler',142,T],['ember',144.3,T+3],['turret',149.4,24.6],['crawler',152,22.4],['spitter',155.4,24.9],['gnat',160,28],['gnat',161,27.4],['turret',161.4,24.6],
  ['ember',170.2,T+2.4],['drone',173,T+5],['ember',174.6,T+2.4],['shield',184,T],['turret',184,T+2.6],['husk',187,T],['husk',188.5,T],['drone',187,T+5],['ember',191.2,T+3]],
 pickups:[['laser',11,3.7],['health',29.6,3.5],['spread',40.6,3.9],['flame',56.4,3.9],['health',73.4,.6],['homing',81.4,9.8],['health',86.6,16.4],['spread',100.4,T+3.6],['health',121.4,25.9],['laser',136.6,T+3.6],['flame',155.4,26],['health',172.3,T+2.9],['homing',184,T+3.7],['health',189,T+.9]],
 barrels:[[13.6,0],[23.4,0],[58.6,0],[71.6,-.4],[105,T],[139,T],[186.6,T]],
 // burners in the floor: [x, floor height, flame height, seconds into the cycle]
 jets:[[24.6,0,2.2,0],[28.4,0,2.2,1.5],[51.4,0,3,0],[53.2,0,3,.5],[55,0,3,1],[96.4,T,2.4,0],[133.9,T,2.2,0],[141.4,T,3,1.5],[181.4,T,2.4,.4],[186.2,T,2.4,1.9]],
 // molten metal: its usual height, then its height after the climb, and the stretches where it surges
 lava:{y:-2.6,top:21.2,surges:[[110.6,131,22.95],[145,165.8,22.95]],high:T+.55},
 shaft:{x0:79.2,x1:94.3,gate:80.8,top:T-.1,cam:86.75,rise:.95},
 arenas:[{kind:'gate',name:'The Gatekeeper',ox:102,oy:T,at:195.5,min:192.9,max:203.5,cam:201,back:194.4,far:21,cy:2.75}],
 base:(x,y)=>x>94.3||x>79&&y>T-1?T:0,
 fog:['#3d5d70',24,92],build};
export const lavaMat=()=>new THREE.ShaderMaterial({uniforms:{time:{value:0},heat:{value:0}},vertexShader:'varying vec3 w;varying vec3 n;void main(){n=normal;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
 fragmentShader:'varying vec3 w;varying vec3 n;uniform float time,heat;'+NOISE+`void main(){bool top=n.y>.5;vec3 p=top?vec3(w.x*.42,time*.13,w.z*.62):vec3(w.x*.5,w.y*1.1+time*.1,3.);float a=fbm(p+vec3(time*.12,0.,0.)),b=fbm(p*2.7+vec3(-time*.2,4.,a*2.));
  float k=a*.7+b*.45+heat*.12;vec3 c=mix(vec3(.16,.018,.01),vec3(.78,.1,.015),smoothstep(.4,.6,k));c=mix(c,vec3(1.75,.5,.07),smoothstep(.6,.76,k));c=mix(c,vec3(2.6,1.5,.5),smoothstep(.78,.92,k));
  if(top){float d=smoothstep(-12.,-46.,w.z);c=mix(c,vec3(1.,.27,.12),d*.75);}gl_FragColor=vec4(c,1.);}`});
function build(){seed(23);const L=FOUNDRY,root=new THREE.Group(),chunks=[],K=(c,o)=>mat(c,o);
  const m=W.G.m={...W.M(),conc:K('#59606e',{metal:.35,rough:.6,grime:.95,scale:1,moss:'#23503c',rim:.5}),steel:K('#7a4227',{metal:.6,rough:.5,grime:1,scale:1.3,rim:.9}),grass:K('#2f7d58',{dbl:1,grime:.6,rim:.8,scale:.7}),leaf:K('#23705c',{dbl:1,grime:.5,rim:.8,rough:.5})};
  const hot=K('#2a0a02',{glow:'#ff6a1c',gi:3.2}),cy=m.cy,col=K('#33424f',{metal:.5,rough:.55,grime:.9,scale:.8,panel:.5,rim:.9}),rust=K('#8a3f24',{metal:.5,rough:.55,grime:1,scale:.9,rim:.9}),beam=K('#2a3742',{metal:.5,rough:.6,grime:.8,scale:.7,rim:.7}),vein=K('#46305a',{rough:.5,grime:.7,scale:.6,rim:1});
  const chunk=(a,b,fn,shadow=true,pad=10,y0=-99,y1=99)=>{const g=new THREE.Group();W.into(g);fn(g);const k=bake(g,{shadow});root.add(k);if(!shadow)k.traverse(o=>{o.castShadow=false});chunks.push({g:k,x0:a-pad,x1:b+pad,y0,y1})};
  const near=y=>[y-13,y+13];
  L.ground.forEach(([a,b,y])=>{const low=y===22.4;for(let x=a;x<b-.1;){const e=b-x<13?b:x+9,x0=x;chunk(x0,e,g=>{W.platform(x0,e,y,3,.55,{g:42,bare:low});box(g,m.haz,e-x0-.1,.1,.06,V((x0+e)/2,y-.12,1.52),0,.02);
      for(let q=x0+.35;q<e-.2;q+=.7)box(g,K('#15171b'),.2,.11,.05,V(q,y-.12,1.54),-.5,.01);
      for(let p=x0+2;p<e;p+=5.5){cyl(g,col,V(p,y-.5,-1.1),V(p,y-9,-1.1),.62);cyl(g,rust,V(p,y-1.5,-1.1),V(p,y-1.85,-1.1),.74);if(!low)box(g,hot,.12,.5,.06,V(p,y-1.05,-.45),0,.02)}
      if(R()<.7)W.fern(g,R()<.4?m.leaf:m.leafP,V(rr(x0+.8,e-.8),y,-1.1),10,rr(.7,1.2));
      const q=rr(x0+1.4,e-1.4);if(R()<.6){cyl(g,rust,V(q-.9,y+.32,-1),V(q+.9,y+.32,-1),.3);for(const s of[-.6,.6])cyl(g,m.steelD,V(q+s,y+.32,-1),V(q+s+.1,y+.32,-1),.34)}
      else{box(g,m.steelD,.9,1.3,.5,V(q,y+.65,-1),0,.05);box(g,hot,.5,.34,.05,V(q,y+.8,-.74),0,.03);glow(g,'#ff6a1c',1.6,V(q,y+.8,-.5),.4)}},true,10,...near(y));x=e}});
  L.plats.forEach(([a,b,y])=>chunk(a,b,g=>{W.platform(a,b,y,2.2,.3,{g:34});box(g,m.haz,b-a-.1,.07,.05,V((a+b)/2,y-.1,1.12),0,.02);for(const s of[a+.4,b-.4])cyl(g,m.steelD,V(s,y-.2,-.9),V(s,y+9,-.9),.035)},true,10,...near(y)));
  L.jets.forEach(([x,y])=>chunk(x,x,g=>{cyl(g,m.steelD,V(x,y-.02,.2),V(x,y+.12,.2),.34);cyl(g,hot,V(x,y+.1,.2),V(x,y+.14,.2),.2)},true,10,...near(y)));
  // the crucible: a tall shaft with a gate that closes behind you
  chunk(77,98,g=>{for(let y=-7;y<23;y+=3){box(g,col,2.6,2.95,3.4,V(95.6,y+1.5,0),0,.06);box(g,rust,.2,.35,3.5,V(94.4,y+1.5,0),0,.03);if(y>0)box(g,hot,.05,1.1,.1,V(94.28,y+1.5,1.2),0,.02)}
    for(let y=4.6;y<34;y+=3){box(g,col,2,2.95,3.4,V(77.9,y+1.5,0),0,.06);box(g,hot,.05,1.1,.1,V(78.94,y+1.5,1.2),0,.02);glow(g,'#ff5a1c',1.4,V(79,y+1.5,1.4),.35)}},true,10);
  const gate=(()=>{const g=new THREE.Group();W.into(g);box(g,rust,.7,4.9,3.2,V(0,2.4,0),0,.06);for(let i=0;i<4;i++)box(g,m.haz,.74,.3,3.24,V(0,.6+i*1.2,0),0,.03);const b=bake(g);root.add(b);b.position.set(78.7,4.8,0);return b})();
  // machinery behind the path; it scrolls slower because it is further away
  for(let i=0;i<30;i++){const x=-18+i*8+rr(-1,1),z=rr(-10,-7),r=rr(.75,1.2);chunk(x,x,g=>{cyl(g,i%3?col:rust,V(x,-14,z),V(x,46,z),r);for(let y=-6+rr(0,3);y<44;y+=6.2){cyl(g,rust,V(x,y,z),V(x,y+.7,z),r*1.2);if(R()<.55)box(g,R()<.75?cy:hot,.16,1.3,.1,V(x+rr(-.3,.3),y+3,z+r),0,.02)}},false,14)}
  for(let i=0;i<13;i++){const x=-20+i*18;chunk(x,x+18,g=>{for(let y=-3;y<42;y+=6.5){box(g,beam,18.2,.8,.5,V(x+9,y+(i%2)*.8,-13),0,.05);box(g,beam,18.2,.4,.4,V(x+9,y+2.1+(i%2)*.8,-13),0,.05);for(let q=0;q<6;q++)cyl(g,beam,V(x+q*3,y+(i%2)*.8,-13),V(x+q*3+1.5,y+2+(i%2)*.8,-13),.1);for(let q=0;q<6;q++)cyl(g,beam,V(x+q*3+1.5,y+2+(i%2)*.8,-13),V(x+q*3+3,y+(i%2)*.8,-13),.1)}
     const v=x+rr(2,14);tube(g,vein,[V(v,-10,-6.5),V(v+rr(-1.5,1.5),4,-6),V(v+rr(-2,2),17,-6.4),V(v+rr(-2,2),30,-6),V(v+rr(-2,2),44,-6.5)],.3,.18,90,9,.1)},false,16)}
  for(let i=0;i<12;i++){const x=-16+i*20+rr(-3,3);chunk(x,x,()=>{for(let k=0;k<3;k++)W.tower(x+k*6,-34+rr(-4,4),rr(2.4,4),k%2?rr(40,58):rr(20,32),'#2c4654',1,0)},false,26)}
  // ladles that pour glowing metal
  const pour=lavaMat();for(const[x,y]of[[6,9],[36,10],[57,11],[86.6,31],[103,T+9],[137,T+10],[172,T+11],[198,T+10]])chunk(x,x,g=>{const z=-4.6;cyl(g,rust,V(x,y-1.1,z),V(x,y+1,z),.85,1.35);cyl(g,m.steelD,V(x,y+.9,z),V(x,y+1.2,z),1.5);cyl(g,hot,V(x,y+1.15,z),V(x,y+1.24,z),1.25);for(const s of[-1.3,1.3])cyl(g,m.steelD,V(x+s,y+1,z),V(x+s*.4,y+9,z),.06);
     const o=mesh(new THREE.CylinderGeometry(.13,.22,26,10),pour,V(x+.9,y-12.6,z+.2),g);o.userData.keep=true;o.castShadow=false;glow(g,'#ff7a24',5,V(x,y,z+.8),.5);glow(g,'#ff6a1c',2.6,V(x+.9,y-3,z+.5),.45)},false,8);
  // molten metal, haze and light shafts follow the camera
  const lm=lavaMat(),lava=new THREE.Mesh(new THREE.BoxGeometry(110,24,62),lm);lava.geometry.translate(0,-12,-29);root.add(lava);
  const back=new THREE.Group();root.add(back);W.into(back);
  const wall=shaderPlane(back,170,100,V(0,4,-62),`uniform vec3 a,b,c;void main(){float t=vUv.y;vec3 k=mix(c,b,smoothstep(.36,.47,t));k=mix(k,a,smoothstep(.46,.68,t));float n=fbm(vec3(vUv.x*14.,vUv.y*5.,2.));k*=.75+.5*n;gl_FragColor=vec4(k,1.);}`,{a:{value:new THREE.Color('#12657c')},b:{value:new THREE.Color('#3f7d8c')},c:{value:new THREE.Color('#ff5a2c')}});
  W.rays('#7fe6ff',.42,-2,6,.5);const smoke=mist(back,90,13,V(0,-3,-17),'#ff7a4a',.6,4);mist(back,60,8,V(0,-3.4,-6),'#ff5a2c',.45,9);
  const heat=mist(back,40,5,V(0,-3.6,2.3),'#ff6a2c',.35,12);
  return{root,gate,lava,follow(x,y,t=0,hot=0){lm.uniforms.time.value=pour.uniforms.time.value=t;lm.uniforms.heat.value=hot;lava.position.set(x,lava.userData.y??L.lava.y,2.1);back.position.set(x,y-2.4,0);
     // haze sits on the molten metal, not on the camera
     smoke.position.y=lava.position.y-y+4.4;heat.position.y=lava.position.y-y+3.6;for(const c of chunks)c.g.visible=x>c.x0&&x<c.x1&&y>c.y0&&y<c.y1}}}
Object.assign(FOUNDRY,{rim:['#ff7a3c',.45,-.25,-.35],sun:['#86dcff',3,9,24,-6],sky:['#4fb4d0','#ff4a14',2],fill:['#ff9a62',.8,-4,-5,14]});
export function makeEmber(){const g=new THREE.Group(),b=new THREE.Mesh(new THREE.IcosahedronGeometry(.36,2),lavaMat());g.add(b);glow(g,'#ff7a24',2.6,V(0,0,.2),.7);const mt=b.material;g.userData.anim=(dt,vx,e)=>{mt.uniforms.time.value+=dt*4;mt.uniforms.heat.value=1.2;b.rotation.x+=dt*4;b.scale.set(1,1+Math.min(.5,Math.abs(e.vy)*.03),1)};return g}
