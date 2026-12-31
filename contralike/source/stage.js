// The Skyway test stage: layout, scenery and lighting.
import {THREE,V,opt,R,rr,seed,mat,mesh,box,ball,cyl,tube,glow,mist,env} from './kit.js';
import * as W from './world.js';
import {bake} from './rig.js';
// ground slabs and jump-through platforms: [x0, x1, y]
export const GROUND=[[-9,18,0],[20.4,38,-.5],[48,70,0],[72.6,88,-.4],[90.4,102,0],[104.8,122,0],[139.4,160,-.3],[177.4,195.6,0],[198,222.4,0]];
export const PLATS=[[8,13,2.6],[24,28,2.1],[30.5,34.5,2.4],[40.4,44.2,.6],[52,56,2.6],[58,62,2.9],[64,68,2.5],[77,81.5,2.2],[92.2,95.6,2.7],[97.6,100.8,2.9],[109,113.4,2.7],[115.6,119.4,2.5],[144,148.4,2.3],[151,155,2.6],[182,186,2.7],[188.4,192.4,2.4],[201,204.8,2.6],[215.2,219,2.6]];
// platforms that carry you: centre, width, how far they travel, seconds per trip
export const MOVERS=[{x:126,y:.5,w:3.4,dx:2.1,dy:0,per:4.6},{x:131.3,y:1.6,w:3,dx:0,dy:1.3,per:4},{x:136,y:.7,w:3.2,dx:1.7,dy:0,per:4.2}];
// slabs that shake, then fall: [centre, y]
export const CRUMBLE=[161.4,163.5,165.6,167.7,169.8,171.9,174,176.1].map((x,i)=>[x,i%2?.15:-.15]);
export const CHECKS=[-4,21.5,49,73.6,91.6,105.8,140.4,178.4,199];
export const SPAWNS=[ // [type, x, y]
 ['husk',12,0],['crawler',16,0],['turret',11,2.6],['husk',25,-.5],['drone',27,4.8],['turret',33,2.4],['crawler',35,-.5],['crawler',37,-.5],['drone',42,5],
 ['husk',54,0],['husk',57,0],['turret',60,2.9],['drone',62,5],['crawler',66,0],['crawler',68.5,0],['husk',67,2.5],['drone',74,5],['husk',78,-.4],['turret',80,2.2],['husk',83,-.4],['crawler',86,-.4],['drone',85,5],
 ['shield',113,0],['spitter',117.5,2.5],['gnat',119,5],['gnat',120,4.4],['gnat',121,5.2],['husk',121,0],['drone',131,5.6],['gnat',137,5],['gnat',138,4.4],
 ['shield',147,-.3],['turret',146,2.3],['spitter',153,2.6],['crawler',151,-.3],['crawler',153,-.3],['shield',157,-.3],['husk',158.4,-.3],['gnat',165,5],['gnat',166,5.6],['drone',171,5.2],
 ['spitter',184,2.7],['shield',185,0],['crawler',188,0],['turret',190.4,2.4],['shield',192,0],['husk',194,0],['drone',191,5.4],['gnat',194,5],['gnat',195,5.6]];
export const PICKUPS=[['spread',10.4,3.7],['laser',42.6,1.7],['flame',62.8,4.4],['health',76,.8],['health',93.8,3.8],['homing',111.2,3.9],['health',131.3,5],['flame',153,3.8],['laser',180,.9],['spread',190.4,3.6],['health',200,.9]];
export const BARRELS=[[14.6,0],[15.3,0],[31.5,-.5],[55.6,0],[84.4,-.4],[114.6,0],[149.6,-.3],[156,-.3],[186.6,0]];
// boss fights: where they start, how far you can move, and where the camera sits
export const ARENAS=[{kind:'warden',name:'The Warden',at:93.5,min:90.9,max:101.5,cam:99,back:92.4,far:21,cy:2.75},
 {kind:'carrier',name:'Drone Carrier',at:201.5,min:198.6,max:221.8,cam:210,back:200.2,far:25.5,cy:3.55}];
export const END=210;
export const SKYWAY={name:'the Skyway',short:'Skyway',cleared:'Skyway cleared',end:END,ground:GROUND,plats:PLATS,movers:MOVERS,crumble:CRUMBLE,checks:CHECKS,spawns:SPAWNS,pickups:PICKUPS,barrels:BARRELS,arenas:ARENAS,jets:[],base:()=>0,fog:['#7d5a86',26,105],rim:['#ff9450',.6,.65,-.35],sun:['#ffb27a',4.2,13,23,8.5],sky:['#5fb8d8','#3a1c46',1.35],fill:['#8fc4ff',.9,-6,5,14],build:buildStage};
// a loose platform, built around its own centre so that it can move
export function makePlatform(w,thruster){const m0=W.G.m;opt.local=true;W.G.m=W.M();const g=new THREE.Group();W.into(g);W.platform(-w/2,w/2,0,2.2,.3,{g:70,bare:!thruster});if(thruster)for(const s of[-1,1]){box(g,W.G.m.steelD,.5,.35,.7,V(s*w*.32,-1.15,.2),0,.08);box(g,W.G.m.cy,.34,.08,.5,V(s*w*.32,-1.35,.2),0,.03);glow(g,'#2fe0ff',1.2,V(s*w*.32,-1.5,.5),.55)}const b=bake(g);opt.local=false;W.G.m=m0;return b}
// lights shared by every stage; each stage sets their colours when it starts
export function makeLights(scene){const sun=new THREE.DirectionalLight();sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-12,right:12,top:10,bottom:-8,near:1,far:60});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;const hemi=new THREE.HemisphereLight(),fill=new THREE.DirectionalLight();scene.add(sun,sun.target,hemi,fill);scene.fog=new THREE.Fog('#000',1,2);let at;
  return{sun,hemi,enter(L){at=L;const[f,n,z]=L.fog;scene.fog.color.set(f);scene.fog.near=n;scene.fog.far=z;env.rim.set(L.rim[0]);env.rimDir.set(...L.rim.slice(1)).normalize();sun.color.set(L.sun[0]);sun.intensity=L.sun[1];hemi.color.set(L.sky[0]);hemi.groundColor.set(L.sky[1]);hemi.intensity=L.sky[2];fill.color.set(L.fill[0]);fill.intensity=L.fill[1];fill.position.set(...L.fill.slice(2))},
   follow(x,y){const q=Math.round(x*4)/4,h=Math.round(y*4)/4;sun.target.position.set(q,h,0);sun.position.set(q+at.sun[2],h+at.sun[3],at.sun[4])}}}
export function buildStage(scene,sun,hemi){const root=new THREE.Group();seed(11);W.G.m=W.M();const m=W.G.m,chunks=[];
  const chunk=(x,fn,shadow=true,pad=10)=>{const g=new THREE.Group();W.into(g);fn(g);const b=bake(g,{shadow});root.add(b);b.traverse(o=>{if(!shadow)o.castShadow=false});chunks.push({g:b,x0:x[0]-pad,x1:x[1]+pad});return b};
  GROUND.forEach(([a,b,y],gi)=>{for(let x=a;x<b-.1;){let e=b-x<13?b:x+9;const x0=x;chunk([x0,e],g=>{W.platform(x0,e,y,3,.55,{g:90});for(let p=x0+2;p<e;p+=5.5)box(g,m.conc,1.2,9,1.6,V(p,y-5.1,-1.2),0,.08);
      if(x0===a&&gi)for(let i=0;i<4;i++)cyl(g,m.steel,V(a+.1,y-.15-.1*i,-1+i*.5),V(a-rr(.4,1),y-.2-.1*i-rr(0,.3),-1+i*.5),.03);if(e===b)for(let i=0;i<4;i++)cyl(g,m.steel,V(b-.1,y-.15-.1*i,-1+i*.5),V(b+rr(.4,1),y-.2-.1*i-rr(0,.3),-1+i*.5),.03);
      for(let i=0;i<3;i++)W.fern(g,R()<.5?m.leaf:m.leafP,V(rr(x0+.6,e-.6),y,-1.1),12,rr(.9,1.5));
      if(R()<.6){const q=rr(x0+1.5,e-1.5);box(g,m.haz,1.1,.55,.4,V(q,y+.3,-.8),.02,.05);for(let i=0;i<4;i++)box(g,mat('#1c1e22'),.12,.6,.42,V(q-.4+i*.28,y+.3,-.8),-.5,.01)}
      const q=rr(x0+2,e-2);tube(g,m.root,[V(q-3,y+.02,1),V(q-1,y+.1,1.25),V(q+1,y+.02,1.1),V(q+2.6,y+.05,1.3)],.13,.03,40,8,.12);for(let i=0;i<3;i++){ball(g,m.podg,.09,V(q-1.6+i*1.2,y+.12,1.3));glow(g,'#ff2d8a',.8,V(q-1.6+i*1.2,y+.14,1.45),.45)}});x=e}});
  PLATS.forEach(([a,b,y])=>chunk([a,b],g=>{W.platform(a,b,y,2.2,.3,{g:80});cyl(g,m.steelD,V((a+b)/2,y-.3,-.9),V((a+b)/2,y+7,-.9),.08)}));
  // scenery that scrolls slower because it is further away
  const td=mat('#2c2a44',{rough:.8,grime:.7,rim:1}),lf=mat('#1f6a62',{dbl:1,rough:.6,rim:.9}),lp=mat('#7a2c70',{dbl:1,rough:.6,rim:.9});
  for(let i=0;i<33;i++){const x=-14+i*7.6+rr(-1,1);chunk([x,x],g=>W.tree(x,-9,rr(-16,-12),rr(14,15.8),td,i%2?lf:lp),false,16)}
  for(let k=0;k<11;k++)chunk([-40+k*28,-12+k*28],()=>{for(let i=0;i<5;i++)W.tower(-40+k*28+i*5.6+rr(-1,1),-60+rr(-8,8),rr(3,5.5),rr(14,30),'#4a3a63',1,rr(-.06,.06))},false,40);
  for(let k=0;k<10;k++)chunk([-22+k*26,4+k*26],g=>{for(let i=0;i<4;i++)W.tower(-22+k*26+i*6.4+rr(-1,1),-24+rr(-3,3),rr(2,3.2),rr(9,16),'#33405a',1,rr(-.12,.12));const x=-12+k*26;tube(g,mat('#3c2b4f',{rough:.6,grime:.7,scale:.5,rim:1}),[V(x-6,-8,-30),V(x-3.5,5,-30),V(x+2,rr(8,10.5),-31),V(x+7,6,-32),V(x+9,-6,-32)],1.15,.5,60,14,.07)},false,24);
  const dark=new THREE.MeshBasicMaterial({color:'#04090d',side:THREE.DoubleSide});
  for(let i=0;i<16;i++){const x=-6+i*15+rr(-2,2);chunk([x,x],g=>W.leaves(g,dark,11,W.leafGeo(.5,2.1),o=>{o.position.set(x,-4.3,4.2);o.rotation.set(rr(.1,.5),0,rr(-1.1,1.1),'ZYX');o.scale.setScalar(rr(.4,.8))}),false,4)}
  // sky, haze and light shafts follow the camera
  const back=new THREE.Group();root.add(back);W.into(back);const sky=W.sky('#152a5c','#a8456f','#ff9a58','#ffd08a',13,1,8.5);mist(back,130,24,V(0,-1,-48),'#ff9d78',.75,1);mist(back,90,15,V(0,-2,-19),'#d98a9a',.7,4);mist(back,60,9,V(0,-2.4,-9),'#79c4c4',.5,8);W.rays('#ffb070',.5,2,5,-.5);mist(back,34,4.5,V(0,-3.2,1.8),'#5aa7ad',.5,12);
  // sunset fades to dusk over the second half of the stage
  const U=sky.material.uniforms,mix=[[U.a.value,'#0a1238'],[U.b.value,'#4c2a78'],[U.c.value,'#d8577c'],[U.sc.value,'#ffb09a'],[scene.fog.color,'#4a3f7e'],[sun.color,'#ff8f8a'],[hemi.color,'#6a8ff0'],[env.rim,'#ff7fa0']].map(([c,to])=>[c,c.clone(),new THREE.Color(to)]);
  return{root,follow(x,y){const f=Math.max(0,Math.min(1,(x-100)/70));for(const[c,a,b]of mix)c.lerpColors(a,b,f);back.position.x=x;for(const c of chunks)c.g.visible=x>c.x0&&x<c.x1}}}
export function makeBarrel(){const g=new THREE.Group();cyl(g,mat('#a83a24',{metal:.4,rough:.45,grime:.9,scale:2,rim:.8}),V(0,0),V(0,.9),.32);for(const y of[.15,.45,.75])cyl(g,mat('#2b333d',{metal:.6,rough:.5,grime:.8,rim:.6}),V(0,y),V(0,y+.05),.34);return bake(g)}
