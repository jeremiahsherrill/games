import {THREE,V,shaderPlane} from './kit.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {Hero,makeHusk,makeCrawler,makeDrone,makeTurret,makeShield,makeGnat,makeSpitter,makeCarrier,makeBoss} from './rig.js';
import {SKYWAY,makeBarrel,makeLights,makePlatform} from './stage.js';
import {FOUNDRY,makeEmber} from './foundry.js';
import {EXPRESS,SPEED,BEAM,CEIL,TUNNEL,makeRider,makeEngine} from './express.js';
import {CANOPY,makeDangler,makeQueen,makeEgg} from './canopy.js';
import {UNDERCITY,darkLights,makeStalker,makeHunter} from './undercity.js';
import {ROOT,makeOrb,makeCore} from './root.js';
import {FXs} from './fx.js';
import {ROSTER,BARS} from './roster.js';
import * as snd from './audio.js';
const $=i=>document.getElementById(i),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),PI=Math.PI;

// ---- feel settings: change these to tune the game ----
const T={accel:75,airAccel:48,gravity:40,fallGravity:54,coyote:.09,buffer:.12,dodgeSpeed:14,dodgeTime:.24,dodgeWait:.55,hearts:3,lives:3,invuln:1.4,fuseTime:2.6,fuseWait:9};
// difficulty: hearts, enemy health, boss health, how often they fire, how fast shots fly, how fast molten metal rises
const MODES=[{name:'Normal',hearts:3,hp:1,boss:1,rate:1,shot:1,rise:1},{name:'Hard',hearts:3,hp:1.5,boss:1.4,rate:1.45,shot:1.25,rise:1.2},{name:'Classic (one hit)',hearts:1,hp:1.5,boss:1.4,rate:1.45,shot:1.25,rise:1.2}];
let D=MODES[0];
function setDiff(i){D=MODES[i]||MODES[0];T.hearts=D.hearts;$('diff').textContent='Difficulty: '+D.name;try{localStorage.setItem('vb-difficulty',MODES.indexOf(D))}catch{}}
// ways = shots per pull, fan = angle between them, wait = seconds between pulls
const WEAPONS={rifle:{name:'Rifle',ways:1,fan:0,wait:.105,speed:27,life:.75,dmg:1,r:.06,len:.55,col:[1,.62,.2]},
 spread:{name:'Spread',ways:5,fan:.13,wait:.27,speed:23,life:.5,dmg:1,r:.075,len:.36,col:[1,.3,.14]},
 laser:{name:'Laser',ways:1,fan:0,wait:.3,speed:40,life:.6,dmg:3,r:.075,len:1.7,pierce:1,col:[.15,.8,1]},
 flame:{name:'Flame',ways:2,fan:.1,wait:.045,speed:13,life:.36,dmg:.42,r:.24,len:.3,pierce:1,flame:1,col:[1.6,.6,.12]},
 homing:{name:'Homing',ways:1,fan:0,wait:.17,speed:16,life:1.5,dmg:1.15,r:.08,len:.45,home:7,col:[.75,1,.25]}};
// fusing merges the strengths of both weapons
function fused(a,b){const A=WEAPONS[a],B=WEAPONS[b],has=n=>a===n||b===n;return{name:A.name+' + '+B.name,sfx:has('laser')?'laser':has('flame')?'flame':a,home:has('homing')?9:0,ways:has('spread')?(has('flame')?7:5):has('flame')?3:has('laser')?1:2,fan:has('spread')?.12:.07,wait:has('laser')?.12:.06,speed:Math.max(A.speed,B.speed)*(has('flame')?.8:1.1),life:has('homing')?1.2:has('flame')?.6:.75,dmg:has('laser')?4:has('flame')?1.1:1.8,r:has('laser')?.15:has('flame')?.32:.1,len:has('laser')?2.3:.6,pierce:has('laser')||has('flame'),flame:has('flame')&&!has('laser'),col:has('laser')?(has('flame')?[1.5,.4,1.2]:[.4,.95,1]):[1.4,.6,.2]}}

// ---- renderer ----
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,16/9,.5,300);
let ren;try{ren=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'})}catch(e){$('load').textContent='This game needs WebGL, which this browser has turned off.';throw e}
ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;ren.toneMapping=THREE.NoToneMapping;ren.outputColorSpace=THREE.LinearSRGBColorSpace;$('view').prepend(ren.domElement);
const comp=new EffectComposer(ren,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}));comp.addPass(new RenderPass(scene,cam));
const bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.42,.6,.95);comp.addPass(bloom);
const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},hurt:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 vUv;uniform sampler2D tDiffuse;uniform float hurt;
 void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;vec2 q=vUv-.5;float d=dot(q,q);c*=1.-d*.95;c*=.92;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.14);c=mix(c+vec3(-.012,0.,.022)*(1.-l),c*vec3(1.03,1.,.96),l);c=mix(c,vec3(.8,.05,.1),hurt*d*1.6);gl_FragColor=vec4(c,1.);}`});comp.addPass(grade);
let scale=1,vw=0,vh=0;
function resize(){vw=$('view').clientWidth;vh=$('view').clientHeight;const pr=Math.min(devicePixelRatio||1,1.5,1920/vw)*scale;ren.setPixelRatio(pr);ren.setSize(vw,vh);comp.setPixelRatio(pr);comp.setSize(vw,vh);cam.aspect=vw/vh;cam.updateProjectionMatrix()}
new ResizeObserver(resize).observe($('view'));

// ---- input ----
const key={},press={},MAP={KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r',KeyW:'jump',ArrowUp:'jump',KeyS:'d',ArrowDown:'d',Space:'jump',KeyJ:'fire',ShiftLeft:'dodge',ShiftRight:'dodge',KeyQ:'swap',KeyE:'fuse'};
const down=n=>{if(!key[n])press[n]=true;key[n]=true},up=n=>{key[n]=false};
addEventListener('keydown',e=>{if(e.repeat){if(MAP[e.code]&&mode==='play')e.preventDefault();return}
  if(e.code==='KeyM')setMute();if(e.code==='KeyP'||e.code==='Escape')togglePause();if(mode==='select'){const d={KeyA:-1,ArrowLeft:-1,KeyD:1,ArrowRight:1}[e.code];if(d){e.preventDefault();choose((pick+d+3)%3)}if(/^Digit[123]$/.test(e.code))choose(+e.code[5]-1);if(e.code==='Escape')toTitle()}
  if(e.code==='Enter'&&mode!=='play'&&(mode==='select'||e.target.tagName!=='BUTTON')){e.preventDefault();advance();return}
  if(MAP[e.code]&&mode==='play'){e.preventDefault();down(MAP[e.code])}});
addEventListener('keyup',e=>MAP[e.code]&&up(MAP[e.code]));addEventListener('blur',()=>{for(const k in key)key[k]=false;if(mode==='play')togglePause()});
// mouse: the cursor aims, left button also shoots, right button also dodges. Controllers and touch aim with the stick.
const mouse={on:false,nx:0,ny:0,x:0,y:0},ray=V(0,0);
const point=e=>{if(e.pointerType!=='mouse')return false;const b=$('view').getBoundingClientRect();mouse.nx=(e.clientX-b.left)/b.width*2-1;mouse.ny=1-(e.clientY-b.top)/b.height*2;mouse.on=true;return true};
$('view').addEventListener('pointermove',point);
$('view').addEventListener('pointerdown',e=>{if(!point(e)||mode!=='play'||e.target.closest('button'))return;$('view').setPointerCapture(e.pointerId);if(e.button===0)down('fire');if(e.button===2)press.dodge=true});
for(const n of['pointerup','pointercancel'])$('view').addEventListener(n,e=>{if(e.pointerType==='mouse'&&e.button!==2)up('fire')});
function cursor(){if(!mouse.on)return;ray.set(mouse.nx,mouse.ny,.5).unproject(cam).sub(cam.position);const k=(.4-cam.position.z)/ray.z;mouse.x=cam.position.x+ray.x*k;mouse.y=cam.position.y+ray.y*k}
let padWas={};function pad(){const p=[...(navigator.getGamepads?.()||[])].find(Boolean);if(!p)return null;const b=i=>p.buttons[i]?.pressed,ax=p.axes[0]||0,ay=p.axes[1]||0;const s={l:ax<-.4||b(14),r:ax>.4||b(15),u:ay<-.45||b(12),d:ay>.45||b(13),jump:b(0),dodge:b(1),fire:b(2)||b(7),swap:b(3),lock:b(4)||b(6),fuse:b(5)};if(Object.values(s).some(Boolean))mouse.on=false;
  for(const n of['jump','dodge','swap','fuse'])if(s[n]&&!padWas[n])press[n]=true;const st=b(9)||b(0);if(st&&!padWas.st){if(mode!=='play')advance();else if(b(9))togglePause()}if(mode==='select')for(const[n,d]of[['l',-1],['r',1]])if(s[n]&&!padWas[n])choose((pick+d+3)%3);padWas={...s,st};return s}
// touch: left half is a stick, right side has buttons
if(matchMedia('(pointer:coarse)').matches){document.body.classList.add('touch');const st=$('stick'),kn=$('knob');const mv=e=>{const b=st.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*2-1,y=(e.clientY-b.top)/b.height*2-1,L=Math.max(1,Math.hypot(x,y));kn.style.transform=`translate(${x/L*36}px,${y/L*36}px)`;key.l=x<-.3;key.r=x>.3;key.u=y<-.42;key.d=y>.42};
  st.onpointerdown=e=>{st.setPointerCapture(e.pointerId);mv(e)};st.onpointermove=e=>{if(st.hasPointerCapture(e.pointerId))mv(e)};st.onpointerup=st.onpointercancel=()=>{key.l=key.r=key.u=key.d=false;kn.style.transform=''};
  document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);down(b.dataset.k)};b.onpointerup=b.onpointercancel=()=>up(b.dataset.k)})}
document.addEventListener('contextmenu',e=>e.preventDefault());

// ---- world ----
const LEVELS=[SKYWAY,FOUNDRY,EXPRESS,CANOPY,UNDERCITY,ROOT],lights=makeLights(scene),night=darkLights(scene),built=[];
let level=0,L,stage,moving,GROUND,PLATS,CHECKS,SPAWNS,PICKUPS,BARRELS,ARENAS,END;
// builds a stage the first time it is needed, then swaps it in
function loadLevel(i){level=i;L=LEVELS[i];lights.enter(L);night.on(L.dark);if(!built[i]){const s=L.build(scene,lights.sun,lights.hemi);
    s.moving=[...L.movers.map(m=>({...m,x0:m.x,y0:m.y,g:makePlatform(m.w,true),ddx:0})),...L.crumble.map(([x,y])=>({x,y,x0:x,y0:y,w:2,crumble:true,t:-1,ddx:0,g:makePlatform(2)}))];s.moving.forEach(m=>{s.root.add(m.g);m.g.position.set(m.x,m.y,0)});scene.add(s.root);built[i]=s}
  built.forEach((s,j)=>{if(s)s.root.visible=j===i});stage=built[i];moving=stage.moving;({ground:GROUND,plats:PLATS,checks:CHECKS,spawns:SPAWNS,pickups:PICKUPS,barrels:BARRELS,arenas:ARENAS,end:END}=L)}
loadLevel(0);
const fx=new FXs(scene),heroes=ROSTER.map(c=>new Hero(scene,c.id));
let pick=0;try{pick=Math.max(0,ROSTER.findIndex(c=>c.id===localStorage.getItem('vb-character')))}catch{}
let who=ROSTER[pick],hero=heroes[pick];
const P={},MAKE={husk:makeHusk,crawler:makeCrawler,drone:makeDrone,turret:makeTurret,shield:makeShield,gnat:makeGnat,spitter:makeSpitter,ember:makeEmber,rider:makeRider,dangler:makeDangler,egg:makeEgg,stalker:makeStalker,orb:makeOrb},SPEC={husk:{hp:4,hw:.3,h:1.75,pts:100},crawler:{hp:2,hw:.5,h:.85,pts:80},drone:{hp:3,hw:.5,h:.7,pts:150},turret:{hp:7,hw:.38,h:1.3,pts:200},shield:{hp:5,hw:.32,h:1.75,pts:200},gnat:{hp:1,hw:.3,h:.45,pts:50},spitter:{hp:8,hw:.5,h:1.4,pts:220},ember:{hp:2,hw:.32,h:.6,pts:60},rider:{hp:9,hw:.8,h:1.1,pts:300},dangler:{hp:3,hw:.45,h:.8,pts:120},egg:{hp:4,hw:.36,h:.8,pts:40},stalker:{hp:6,hw:.34,h:1.75,pts:160},orb:{hp:6,hw:.42,h:1,pts:180}};
const white=new THREE.MeshBasicMaterial({color:new THREE.Color(2.4,2,2.2)}),pool={};
// moving platforms and crumbling slabs
function movePlatforms(dt){for(const m of moving){const ox=m.x;if(m.crumble){if(m.t>=0){m.t+=dt;if(m.t>.55){if(!m.gone){m.gone=true;m.vy=0}m.vy-=30*dt;m.y+=m.vy*dt}if(m.t>3.4&&Math.abs(P.x-m.x0)>1.6){m.t=-1;m.gone=false;m.y=m.y0;fx.dust(m.x0,m.y0,8)}}}else{const a=time*2*PI/m.per;m.x=m.x0+Math.sin(a)*m.dx;m.y=m.y0+Math.sin(a)*m.dy}
  m.ddx=m.x-ox;m.g.visible=Math.abs(m.x-camX)<14&&m.y>m.y0-12;m.g.position.set(m.x+(m.t>=0&&!m.gone?Math.sin(time*70)*.04:0),m.y,0)}}
// molten metal: it rises through the crucible, and surges over low floors
const lava={y:-99,base:-99,rise:false,sur:0,t:0,hot:0};
function resetLava(){if(!L.lava){lava.y=lava.base=-99;lava.rise=false;lava.sur=lava.t=lava.hot=0;return}const up=CHECKS[check]>L.shaft.x1;lava.base=lava.y=up?L.lava.top:L.lava.y;lava.rise=false;lava.sur=lava.t=lava.hot=0;stage.gate.position.y=4.8}
function lavaStep(dt){if(!L.lava)return;const S=L.shaft,A=L.lava;
  if(P.x>S.x1&&!lava.rise&&lava.base<A.top){lava.rise=true;lava.wait=0}
  if(!P.dead){if(lava.base<S.top-3&&P.x>S.gate&&P.x<S.x1&&!lava.rise){lava.rise=true;lava.wait=1.6;shake=.6;snd.sfx('alarm');tip('The metal is rising. Climb!')}
    if(lava.rise&&(lava.wait-=dt)<0)lava.base=Math.min(A.top,lava.base+dt*(P.x>S.x1||P.y-lava.base>8?3.4:S.rise*D.rise))}
  if(stage.gate)stage.gate.position.y+=((lava.rise?-.05:4.8)-stage.gate.position.y)*Math.min(1,dt*7);
  // a surge: two seconds of warning, two seconds high, then it drains
  const z=boss?.surge?A.high:P.x>S.x1?A.surges.find(q=>P.x>q[0]&&P.x<q[1])?.[2]:null;
  if(z||lava.t>0){const o=lava.t;lava.t+=dt;if(o===0)lava.t=2.2;if(z)lava.z=z;const c=lava.t%8.4;if(!z&&c<2.4)lava.t=0;if(c>=3.4&&o%8.4<3.4){snd.sfx('alarm');shake=Math.max(shake,.25);if(!stats.surge){stats.surge=1;tip('Surge coming. Get off the low floor!')}}
    lava.hot=c>3.4&&c<7.6?1:0;const f=c<5.2?0:c<5.9?(c-5.2)/.7:c<7.3?1:c<8.2?1-(c-7.3)/.9:0;lava.sur=f*f*(3-2*f)*(lava.z-lava.base)}else lava.sur=lava.hot=0;
  lava.y=lava.base+lava.sur;if(!P.dead&&P.y<lava.y+.02){P.inv=0;P.dodge=-1;hurtPlayer(true);P.vy=19;P.ground=false;P.on=null;P.y=lava.y+.05;fx.spark(P.x,P.y+.2,18,[3,1.1,.2],8,.6);snd.sfx('sizzle')}
  if(Math.random()<dt*(6+lava.hot*22))fx.spark(camX+(Math.random()-.5)*18,lava.y+.05,2,[2.6,.8,.15],4,.7,.12)}
// floor burners: a flicker of warning, then flame
const JET=3;const jetOn=j=>{const c=(time+j[3])%JET;return c>1.6?1:c>1.05?.18:0};
function jetStep(){if(P.dead)return;for(const j of L.jets)if(Math.abs(j[0]-camX)<11){const c=(time+j[3])%JET;if(c>1.6&&c<1.61&&Math.abs(P.x-j[0])<10&&Math.abs(P.y-j[1])<8)snd.sfx(L.zap?'zap':'flame');if(jetOn(j)===1&&c>1.7&&c<2.9&&Math.abs(P.x-j[0])<.42&&P.y<j[1]+j[2]*.9&&P.y+1.5>j[1])hurtPlayer()}}
// the Express: low beams and tunnels rush at the train from the right
let sweeps=[],swept=[];
function resetSweeps(){sweeps=[];swept=(L.sweeps||[]).map(([x])=>x<CHECKS[check]);if(stage.sweeps)stage.sweeps=sweeps}
function sweepStep(dt){if(!L.sweeps)return;L.sweeps.forEach(([x,kind],i)=>{if(!swept[i]&&P.x>x&&!P.dead&&!boss&&P.x<x+14&&!sweeps.some(s=>s.kind==='tunnel'||s.x>P.x+8)){swept[i]=true;sweeps.push({kind,x:camX+(kind==='beam'?50:56)});snd.sfx('alarm');const k='tip'+kind;if(!stats[k]||stats[k]<2){stats[k]=(stats[k]||0)+1;tip(kind==='beam'?(document.body.classList.contains('touch')?'Low beam! Hold down to lie flat':'Low beam! Hold S or down to lie flat'):'Tunnel ahead. Stay low, don\'t jump!')}}});
  const top=P.y+(P.prone?.5:1.6);for(const s of sweeps){s.x-=SPEED*dt;
    if(s.kind==='beam'){if(!s.snd&&s.x<P.x+9){s.snd=1;snd.sfx('whoosh')}if(!P.dead&&Math.abs(s.x-P.x)<.45&&top>BEAM&&P.y<7)hurtPlayer();for(const e of ents)if(!e.gone&&Math.abs(s.x-e.x)<.5&&e.y+e.h>BEAM&&e.y<7)damage(e,99)}
    else{if(!P.dead&&P.x>s.x&&P.x<s.x+TUNNEL&&top>CEIL&&!P.ground){P.vy=Math.min(P.vy,-5);hurtPlayer()}for(const e of ents)if(!e.gone&&e.x>s.x&&e.x<s.x+TUNNEL&&e.y+e.h>CEIL-.1){if(Math.abs(e.x-s.x)<.6)damage(e,99);else{e.y=CEIL-.1-e.h;e.vy=Math.min(e.vy,0)}}shake=Math.max(shake,P.x>s.x&&P.x<s.x+TUNNEL?.05:0)}}
  sweeps=sweeps.filter(s=>s.x>camX-(s.kind==='beam'?30:TUNNEL+30));stage.sweeps=sweeps}
// a thin line shows the height of a beam that is on its way
const warnLines=()=>{const o=[];for(const s of sweeps)if(s.kind==='beam'&&s.x>P.x)o.push({y:BEAM,x0:P.x-2,x1:Math.min(s.x,camX+14),on:false});return o};
// the Canopy: mushrooms throw you upward, thorn walls block the way until they burn
let thorns=[],springT=[];
function resetForest(){thorns=(L.vines||[]).map(([x,y],i)=>{const g=stage.vines[i];g.visible=true;g.scale.set(1,1,1);return{x,y,hp:12,g,hot:0}});springT=(L.springs||[]).map(()=>9)}
function forestStep(dt){(L.springs||[]).forEach(([x,y,v],i)=>{springT[i]+=dt;const k=stage.springs[i],a=springT[i]<.7?Math.sin(springT[i]*22)*Math.exp(-springT[i]*6)*.5:0;k.scale.set(1-a*.5,1+a,1-a*.5);
    if(!P.dead&&P.vy<=0&&Math.abs(P.x-x)<.85&&P.y>y-.1&&P.y<y+.75&&(P.y>y+.02||!P.ground||springT[i]>.5)){springT[i]=0;P.y=y+.75;P.vy=v;P.boost=true;P.ground=false;P.on=null;P.dodge=-1;P.coy=0;P.buf=0;snd.sfx('spring');fx.spark(x,y+.8,10,[2.2,1.3,.4],5,.4)}});
  if(P.vy<=7)P.boost=false;
  for(const t of thorns)if(!t.gone&&t.hot>0){t.hot-=dt;if(Math.random()<dt*50)fx.spark(t.x+(Math.random()-.5),t.y+Math.random()*4,1,[3,1.1,.2],3,.5,.25,-4)}}
const TALL=7.3;
function thornHit(s){for(const t of thorns)if(!t.gone&&Math.abs(s.x-t.x)<.55+s.r&&s.y>t.y-.2&&s.y<t.y+TALL){if(s.enemy)return true;const fire=s.flame||s.burn;t.hp-=s.dmg*(fire?1:.15);if(fire)t.hot=.6;else if(!stats.thorn){stats.thorn=1;tip('Thorns burn. Use the Flame weapon!')}fx.spark(s.x,s.y,1,fire?[3,1.1,.2]:[.8,.5,1],4,.25);
    if(t.hp<=0){t.gone=true;t.g.visible=false;for(let i=0;i<4;i++)fx.boom(t.x,t.y+.8+i*1.5,1.5);snd.sfx('boom');snd.sfx('crack');shake=Math.max(shake,.35);stats.score+=100}return true}return false}
// the Undercity: what counts as lit
let lampOn=[],bossLamp=0,blind=0;const PIf=a=>Math.atan2(Math.sin(a),Math.cos(a)),aimW=()=>P.face>0?P.aim:PI-P.aim;
function resetDark(){if(!L.dark)return;if(lampOn.length!==L.lamps.length||check===0)lampOn=L.lamps.map(()=>false);bossLamp=0;stage.lamps.forEach((l,i)=>l.set(lampOn[i]))}
const hallLit=(x,y)=>bossLamp||L.lamps.some(([a,b],i)=>lampOn[i]&&Math.abs(a-x)<5.2&&y<b&&b-y<8);
const inBeam=(x,y)=>{const dx=x-P.x,dy=y-P.y-1.3;return!P.dead&&Math.hypot(dx,dy)<9.5&&Math.abs(PIf(Math.atan2(dy,dx)-aimW()))<.36};
function lampHit(s){for(let i=0;i<L.lamps.length;i++){const[x,y]=L.lamps[i];if(!lampOn[i]&&Math.hypot(s.x-x,s.y-y)<.6+s.r){lampOn[i]=true;stage.lamps[i].set(true);snd.sfx('fuse');fx.spark(x,y,16,[3,2.4,1.4],6,.5);stats.score+=50;return true}}return false}
function darkRender(dt){if(!L.dark||mode==='select'||mode==='title'){if(L.dark){night.set({x:2.4,y:0},.1,{x:2.4,y:4.5,i:150},true,.1);stage.beam.visible=false}return}
  const a=aimW();let n=null,d=13;L.lamps.forEach(([x,y],i)=>{const q=Math.hypot(x-camX,(y-camY-1)*.8);if(lampOn[i]&&q<d){d=q;n={x,y}}});if(bossLamp)n={x:arena.cam,y:arena.oy+6,i:190};night.set(P,a,n,!P.dead,dt);stage.beam.visible=!P.dead;stage.beam.position.set(P.x+Math.cos(a)*.9,P.y+(P.prone?.35:1.3)+Math.sin(a)*.9,.25);stage.beam.rotation.z=a}
// the Root: gravity fields. P.y is always the lowest point of the body, so on the ceiling the feet are at P.y + BODY
const BODY=1.7,cyc=z=>z[4]?((time+z[5])%z[4])/z[4]:.25,pull=z=>cyc(z)<.5?-1:1,warnF=z=>z[4]&&(cyc(z)*2%1)*z[4]/2>z[4]/2-.8?1:0;
function gravAt(){if(boss?.grav)return boss.grav;const z=L.flips?.find(z=>P.x>z[0]&&P.x<z[1]&&P.y+.85>z[2]&&P.y+.85<z[3]+20);return z?pull(z):1}
function roofAt(x,y0,y1){let f=null;for(const[a,b,y]of L.roofs||[])if(x+.16>a&&x-.16<b&&y0<=y+.001&&y1>=y&&(f===null||y<f))f=y;return f}
function rootStep(dt){if(!L.flips)return;if(!P.dead)for(const[a,b,y0,y1]of L.spikes)if(P.x>a-.1&&P.x<b+.1&&P.y<y1-.12&&P.y+(P.prone?.5:1.55)>y0+.12)hurtPlayer();
  L.flips.forEach((z,i)=>{if(z[4]&&P.x>z[0]-3&&P.x<z[1]+3&&Math.abs(P.y-z[3])<20){const w=warnF(z);if(w&&!stage.fields[i].w)snd.sfx('charge');stage.fields[i].w=w;if(!stats.pulse){stats.pulse=1;tip('This field keeps turning over. It flickers first')}}})}
function rootRender(){if(!L.flips)return;L.flips.forEach((z,i)=>{const u=stage.fields[i].material.uniforms;u.d.value=-pull(z);u.w.value=warnF(z)});const f=stage.fields[L.flips.length],u=f.material.uniforms;f.visible=!!boss?.grav;if(f.visible){u.d.value=-boss.grav;u.w.value=boss.act==='shift'&&boss.at<1.1?1:0}}
// a swarm that hurries you along: up a climb, or along a tunnel. Touching it costs a heart and pushes it back
const chase={on:false,pos:0,wait:0,a:0,g:null},inChase=()=>{const c=L.chase;return c&&!boss&&!P.dead&&(c.up?P.x>c.x0&&P.x<c.x1&&P.y>c.at&&P.y<c.to-.3:P.x>c.at&&P.x<c.to&&Math.abs(P.y-c.y)<7)};
function resetChase(){chase.on=false;chase.a=0}
function chaseStep(dt){const c=L.chase;if(!c)return;const p=c.up?P.y:P.x,was=chase.on;if(inChase()){if(!was){chase.on=true;chase.pos=p-11;chase.wait=1.2;snd.sfx('alarm');shake=Math.max(shake,.35);tip(c.up?'A swarm is rising. Keep climbing!':'A swarm is behind you. Keep moving!')}}else if(was&&(p>=(c.up?c.to-.3:c.to)||boss))chase.on=false;
  chase.a+=((chase.on?1:0)-chase.a)*Math.min(1,dt*(chase.on?3:1.6));if(!chase.on){chase.pos-=dt*4;return}if(P.dead)return;if((chase.wait-=dt)<0)chase.pos=Math.min(c.to-.6,chase.pos+dt*(p-chase.pos>11?4.5:c.speed*D.rise));
  if(p<chase.pos+.1){P.inv=0;P.dodge=-1;hurtPlayer(true);chase.pos=p-5;chase.wait=.4;if(c.up&&!P.dead){P.vy=15;P.ground=false;P.on=null}fx.spark(P.x,P.y+.8,20,[2.4,.4,1.5],8,.5)}}
function chaseRender(){const c=L.chase;if(!c||chase.a<.02||mode==='select'){if(chase.g)chase.g.visible=false;return}const g=chase.g??=(()=>{const o=shaderPlane(scene,1,1,V(0,0),`uniform float t,a;uniform vec2 s;void main(){vec2 p=vUv*s;float e=s.y-p.y;float n=fbm(vec3(p.x*.55,p.y*.55-t*1.6,t*.5)),n2=fbm(vec3(p*1.5+vec2(0.,-t*2.6),t));float k=smoothstep(.2,2.4,e+(n-.5)*3.2);vec3 col=mix(vec3(.02,.008,.03),vec3(.2,.03,.16),n2);float sp=0.;for(int i=0;i<3;i++){float f=1.1+float(i)*.5;vec2 q=p*f+vec2(sin(t*3.+float(i)*2.+floor(p.y*f))*.4,-t*(2.+float(i)));vec2 c=floor(q);float h=fract(sin(dot(c,vec2(12.9,78.2)))*43758.5);vec2 d=fract(q)-.5-vec2(h-.5,fract(h*7.)-.5)*.6;sp+=step(.45,h)*smoothstep(.16,.02,length(d))*(.6+.4*sin(t*20.+h*40.));}float rim=smoothstep(.0,.9,k)*smoothstep(1.,.35,k);col+=vec3(1.5,.2,.85)*(sp*.9+rim*.55);gl_FragColor=vec4(col,a*min(1.,k*1.05)*smoothstep(0.,.2,vUv.y)*.96);}`,{t:{value:0},a:{value:1},s:{value:V(1,1)}});o.renderOrder=9;o.material.fog=false;return o})();
  const w=c.up?c.x1-c.x0+1.4:12,h=16,u=g.material.uniforms;g.visible=true;u.t.value=time%500;u.a.value=chase.a;u.s.value.set(w,h);g.scale.set(w,h,1);g.rotation.z=c.up?0:-PI/2;if(c.up)g.position.set((c.x0+c.x1)/2,chase.pos+1-h/2,.9);else g.position.set(chase.pos+1-h/2,c.y+2,.9)}
const climbZone=()=>L.climbs?L.climbs.find(z=>P.x>z.x0&&P.x<z.x1&&P.y>z.y0-3&&P.y<z.top-.6):L.shaft&&P.x>L.shaft.x0&&P.x<L.shaft.x1&&P.y<L.shaft.top-.6?L.shaft:null;
const bossModel={};
const HUE={rifle:[1,.62,.2],spread:[1,.3,.14],laser:[.15,.8,1],flame:[1,.6,.1],homing:[.75,1,.25],health:[.3,1,.45]};
let ents=[],shots=[],picks=[],barrels=[],boss=null,bossG=null,beams=[],arena=null,done=0,time=0,play=0,mode='title',shake=0,stop=0,hurtFx=0,camX=0,camY=2.4,spawned,check,stats,winT=0,deadT=0;
function getEnemy(t){const g=(pool[t]??=[]).pop()||MAKE[t]();scene.add(g);g.visible=true;return g}
function drop(e){setFlash(e,false);e.g.visible=false;scene.remove(e.g);pool[e.type].push(e.g)}
function setFlash(e,on){if(e.white===on)return;e.white=on;e.g.traverse(o=>{if(!o.isMesh)return;if(on){o.userData.m=o.material;o.material=white}else if(o.userData.m)o.material=o.userData.m})}
function letter(k){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const col={rifle:'#ffb04a',spread:'#ff5a2c',laser:'#26c9f5',flame:'#ff9f1c',homing:'#b4e63c',health:'#3ddc6d'}[k];g.fillStyle='#10151f';g.beginPath();g.roundRect(8,8,112,112,26);g.fill();g.lineWidth=9;g.strokeStyle=col;g.stroke();g.fillStyle='#fff';g.font='700 84px "Saira Condensed","Arial Narrow",Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(k==='health'?'+':k[0].toUpperCase(),64,70);const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,fog:false}));s.scale.setScalar(.72);return s}
function reset(keep){ents.forEach(drop);ents=[];shots=[];picks.forEach(p=>scene.remove(p.g));barrels.forEach(b=>scene.remove(b.g));spawned=SPAWNS.map(()=>false);check=0;if(!keep){stats={score:0,kills:0,deaths:0};play=0}winT=deadT=0;
  const held=keep&&{lives:P.lives,slots:P.slots,cur:P.cur};Object.assign(P,{x:CHECKS[0],y:0,vx:0,vy:0,face:1,aim:0,ground:true,hp:T.hearts,lives:T.lives,inv:0,dodge:-1,dodgeCd:0,coy:0,buf:0,cool:0,flash:0,prone:false,slots:[who.gun,null],cur:0,fuse:0,charge:1,dead:false,thru:-9},held);resetLava();resetSweeps();resetForest();resetDark();resetChase();
  picks=PICKUPS.map(([k,x,y])=>{if(k===who.gun)k='rifle';const g=letter(k);scene.add(g);return{k,x,y,g}});barrels=BARRELS.map(([x,y])=>{const g=makeBarrelC();g.position.set(x,y,0);scene.add(g);return{x,y,g,hp:2}});
  if(bossG)bossG.visible=false;boss=null;arena=null;done=0;beams=[];P.on=null;P.thruOn=null;P.grav=1;moving.forEach(m=>{m.t=-1;m.gone=false;m.x=m.x0;m.y=m.y0});snd.boss.on=false;hero.reset=true;camX=P.x+3;camY=2.4;$('bossbar').hidden=true;hud()}
let bt;function makeBarrelC(){bt??=makeBarrel();return bt.clone()}
// ---- character select ----
$('cards').innerHTML=ROSTER.map((c,i)=>`<button class="pc" data-i="${i}" style="--c:${c.color}"><b>${c.name}</b><span class="gun">Starts with ${WEAPONS[c.gun].name}</span><span class="ln">${c.line}</span>${BARS.map((n,j)=>`<span class="bar"><em>${n}</em><i style="--v:${c.bars[j]*20}%"></i></span>`).join('')}</button>`).join('');
document.querySelectorAll('.pc').forEach(b=>b.onclick=()=>choose(+b.dataset.i));
function choose(i){pick=i;who=ROSTER[i];hero=heroes[i];try{localStorage.setItem('vb-character',who.id)}catch{}document.querySelectorAll('.pc').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));$('face').src=window.FACES?.[who.id]||who.id+'.png';$('nm').textContent=who.name;$('hud').style.setProperty('--c',who.color);$('hud').style.setProperty('--k',who.ink);if(mode==='select')snd.sfx('pick')}
function toSelect(){pickStage(level);snd.start();snd.pause(false);reset();document.activeElement?.blur();mode='select';heroes.forEach(h=>h.reset=true);show()}
function toTitle(){mode='title';reset();P.x=1.2;show()}
function advance(){if(mode==='title')toSelect();else if(mode==='pause')togglePause();else if(mode==='win')onward();else if(mode!=='load')begin()}
// each hero stands above their own card, whatever the window size
function selectView(dt){const a=vw/vh,h=Math.max(4.1,5.4/a),z=h/2/Math.tan(13*PI/180)+.3,cx=2.4;cam.position.set(cx,1.15-h*.17+.25,z);cam.lookAt(cx,1.15-h*.17,.3);cam.updateMatrixWorld();lights.follow(cx,1.5);stage.follow(cx,2.4,time);
  const box=$('cards').getBoundingClientRect(),cards=$('cards').children;heroes.forEach((q,i)=>{const r=cards[i].getBoundingClientRect(),px=(r.left+r.width/2-$('view').getBoundingClientRect().left)/vw*2-1,x=cx+px*h*a/2-.12,on=i===pick;q.g.rotation.y=-.42;q.pose({x,y:0,face:1,aim:on?.35+Math.sin(time*1.6)*.3:-.35,ground:true,vx:0,vy:0,prone:false,dodge:-1,flash:0},dt,time+i*2);if(on){fx.lights[0].position.set(x+.3,1.9,2);fx.lights[0].color.set(who.color);fx.lights[0].p=7;fx.lights[0].t=1}})}
// builds the chosen stage behind a short loading card if it isn't ready yet
let nextLevel=0;
function go(i,keep){if(i===level){start(keep);return}if(built[i]){loadLevel(i);start(keep);return}const c=document.createElement('div');c.id='load';c.textContent=`Loading ${LEVELS[i].name}…`;$('view').append(c);mode='load';setTimeout(()=>{loadLevel(i);start(keep);render();c.remove()},60)}
function onward(){if(level+1<LEVELS.length)go(level+1,true);else toSelect()}
function pickStage(i){nextLevel=i;document.querySelectorAll('[data-stage]').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
function begin(){go(mode==='select'?nextLevel:level)}
function start(keep){heroes.forEach(h=>h.g.rotation.y=0);document.activeElement?.blur();snd.start();reset(keep);mode='play';show();for(const k in key)key[k]=false;for(const k in press)press[k]=false}
function togglePause(){if(mode==='play')mode='pause';else if(mode==='pause')mode='play';else return;snd.pause(mode==='pause');show()}
function setMute(){$('mute').textContent=snd.mute()?'Sound off':'Sound on'}
function show(){$('pbtn').hidden=mode!=='play';for(const i of['title','select','pause','over','win'])$(i).hidden=mode!==i;$('hud').hidden=mode==='title'||mode==='select';document.body.classList.toggle('playing',mode==='play')}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=begin);document.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>{pickStage(+b.dataset.stage);snd.sfx('pick')});$('next').onclick=onward;document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=toSelect);$('resume').onclick=togglePause;{const f=$('full'),root=document.documentElement,at=()=>document.fullscreenElement||document.webkitFullscreenElement;f.hidden=!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
  f.onclick=()=>{f.blur();try{const r=at()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):(root.requestFullscreen||root.webkitRequestFullscreen).call(root);r?.catch?.(()=>{})}catch{}};
  const upd=()=>{const on=!!at();f.classList.toggle('on',on);f.title=on?'Leave full screen':'Full screen';f.setAttribute('aria-label',f.title)};for(const n of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,upd)}
$('mute').onclick=()=>{setMute();$('mute').blur()};$('pbtn').onclick=()=>{togglePause();$('pbtn').blur()};

// ---- helpers ----
function floorAt(x,y0,y1,hw,thru){let f=null;const test=([a,b,y],plat)=>{if(x+hw>a&&x-hw<b&&y0>=y-.001&&y1<=y&&!(plat&&thru===y)&&(f===null||y>f))f=y};for(const g of GROUND)test(g);for(const p of PLATS)test(p,true);return f}
const onGround=y=>GROUND.some(g=>g[2]===y&&P.x>g[0]-.4&&P.x<g[1]+.4);
function shoot(o){if(shots.length<330)shots.push({t:0,hit:null,...o})}
function enemyShot(x,y,a,sp=7,r=.11){sp*=D.shot;shoot({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:3.4,r,len:r*2,enemy:1,col:[1,.16,.55]})}
const aimAt=(x,y)=>Math.atan2(P.y+(P.prone?.3:1)-y,P.x-x);
function hurtPlayer(force){if(P.dead||(P.inv>0&&!force)||P.dodge>=0&&!force||winT)return;P.hp--;P.inv=T.invuln;hurtFx=1;shake=.45;stop=.07;snd.sfx('hurt');fx.spark(P.x,P.y+1,14,[2.4,.4,.3],6);if(P.hp<=0)die();hud()}
function die(){P.dead=true;P.lives--;stats.deaths++;deadT=1.1;fx.boom(P.x,P.y+.9,1.3);snd.sfx('boom');if(P.cur===1)P.slots[1]=null;else P.slots=[P.slots[1]||who.gun,null];if(!P.slots.includes(who.gun))P.slots=[who.gun,P.slots[0]];P.cur=0;P.fuse=0;hud()}
function respawn(){if(P.lives<=0){mode='over';$('overtxt').textContent=`You reached ${Math.round(clamp((P.x+4)/(END+4),0,1)*100)}% of ${L.name} and beat ${stats.kills} enemies on ${D.name}.`;show();return}
  const rx=boss?arena.back:CHECKS[check];Object.assign(P,{on:null,x:rx,y:GROUND.find(g=>rx<g[1])[2],vx:0,vy:0,grav:1,hp:T.hearts,inv:2.2,dead:false,dodge:-1,face:1});if(!boss){resetLava();resetSweeps()}resetChase();shots=shots.filter(s=>!s.enemy);hero.reset=true;hud()}
function damage(e,d,b){e.hp-=d;e.hitT=.05;fx.spark(b?b.x:e.x,b?b.y:e.y+.8,b?.flame?1:3,b?b.col.map(v=>v*2):[2,1,.4],5,.22,.1);if(e.hp<=0&&!e.gone){e.gone=true;stats.score+=SPEC[e.type].pts;stats.kills++;fx.boom(e.x,e.y+e.h*.55,e.type==='turret'?1.25:1);fx.spark(e.x,e.y+.8,10,[1.6,.25,.9],7,.5);snd.sfx('boom');shake=Math.max(shake,.16);stop=Math.max(stop,.025);P.charge=Math.min(1,P.charge+.06)}else snd.sfx('hit')}
function blast(b){if(b.gone)return;b.gone=true;b.g.visible=false;fx.boom(b.x,b.y+.5,2);snd.sfx('boom');shake=.5;stop=.05;for(const e of ents)if(!e.gone&&Math.hypot(e.x-b.x,e.y+.6-b.y)<2.7)damage(e,12);for(const o of barrels)if(!o.gone&&Math.hypot(o.x-b.x,o.y-b.y)<2.7)o.fuse??=.09;if(!P.dead&&Math.hypot(P.x-b.x,P.y+.7-b.y)<1.7)hurtPlayer()}

// ---- player ----
function player(dt,I){if(P.dead){deadT-=dt;if(deadT<=0)respawn();return}
  const G0=gravAt();if(G0!==P.grav){P.grav=G0;P.ground=false;P.on=null;P.coy=0;P.prone=false;P.vy*=.3;snd.sfx('shift');fx.spark(P.x,P.y+.85,14,G0<0?[.5,1.8,2.4]:[2.4,1.3,.4],5,.4);if(!stats.flip){stats.flip=1;tip('Gravity is upside down here. Run along the ceiling!')}}const gr=P.grav;P.inv-=dt;P.dodgeCd-=dt;P.cool-=dt;P.flash-=dt;P.buf-=dt;P.coy-=dt;if(press.jump)P.buf=T.buffer;
  const mx=(I.r?1:0)-(I.l?1:0),my=(I.u?1:0)-(I.d?1:0),lock=I.lock&&P.ground;
  if(mouse.on){if(P.dodge<0&&Math.abs(mouse.x-P.x)>.15)P.face=mouse.x>P.x?1:-1}else if(mx&&P.dodge<0)P.face=mx;P.prone=gr>0&&P.ground&&my<0&&!mx&&!lock&&P.dodge<0;
  // the mouse aims freely; sticks snap to eight directions. Angles are measured from the way the hero faces
  if(mouse.on){P.aim=Math.atan2(mouse.y-P.y-(gr<0?BODY-1.25:P.prone?.35:1.25),Math.max(.01,(mouse.x-P.x)*P.face));if(P.prone)P.aim=clamp(P.aim,-.08,.7)}else P.aim=P.prone?0:my>0?(mx?PI/4:PI/2):my<0?(mx?-PI/4:P.ground&&!lock?0:-PI/2):0;
  if(press.dodge&&P.dodge<0&&P.dodgeCd<=0){P.dodge=0;P.dodgeCd=T.dodgeTime+T.dodgeWait;P.dodgeDir=mx||P.face;if(!mouse.on)P.face=P.dodgeDir;snd.sfx('dodge');fx.dust(P.x,P.y,6)}
  if(P.dodge>=0){P.dodge+=dt/T.dodgeTime;P.vx=P.dodgeDir*T.dodgeSpeed*(1-.45*P.dodge);P.vy=0;if(P.dodge>=1){P.dodge=-1;P.vx=P.dodgeDir*who.run}}
  else{const want=P.prone||lock?0:mx*who.run,a=(P.ground?T.accel:T.airAccel)*dt;P.vx+=clamp(want-P.vx,-a,a);
    if(P.buf>0&&I.d&&!mx&&gr>0&&P.ground&&!onGround(P.y)){P.thru=P.y;P.thruOn=P.on;P.on=null;P.thruT=.25;P.ground=false;P.buf=0;P.coy=0;P.vy=-3}
    else if(P.buf>0&&P.coy>0){P.vy=who.jump*gr;P.buf=0;P.coy=0;P.ground=false;P.on=null;snd.sfx('jump');fx.dust(P.x,P.y,5)}
    let u=P.vy*gr;if(!I.jump&&u>7&&!P.boost)u=7;P.vy=gr*Math.max(gr<0&&climbZone()?-8.6:-22,u-(u>0?T.gravity:T.fallGravity)*dt)}
  if((P.thruT-=dt)<=0){P.thru=-9;P.thruOn=null}
  if(P.on?.gone)P.on=null;if(P.on){P.x+=P.on.ddx;P.y=P.on.y}
  const oy=P.y,was=P.ground,fall=P.vy;P.x+=P.vx*dt;P.y+=P.vy*dt;P.x=clamp(P.x,boss?arena.min:lava.rise&&P.x<L.shaft.x1?L.shaft.x0+.3:-8,ARENAS[done]?ARENAS[done].max:END+12);{const px=P.x-P.vx*dt;for(const[a,b,y0,y1]of(L.walls||[]).concat(thorns.filter(t=>!t.gone).map(t=>[t.x-.4,t.x+.4,t.y-3,t.y+TALL])))if(P.y<y1&&P.y+1.5>y0&&P.x>a-.3&&P.x<b+.3)P.x=px<(a+b)/2?a-.3:b+.3}
  if(L.shaft&&P.y<L.shaft.top){const w=L.shaft.x1;if(P.x>w-.3&&P.x<w+1.4)P.x=w-.3}P.on=null;P.ground=false;
  if(gr<0){if(P.vy>=0||P.dodge>=0){const f=roofAt(P.x,oy+BODY-.02,P.y+BODY+(was?.06:0));if(f!==null){P.y=f-BODY;P.vy=0;P.ground=true;P.coy=T.coyote;if(!was&&fall>9)fx.dust(P.x,f-.1,7)}}}
  else if(P.vy<=0||P.dodge>=0){let f=floorAt(P.x,oy+.02,P.y-(was?.06:0),.16,P.thru);for(const m of moving)if(m!==P.thruOn&&!m.gone&&Math.abs(P.x-m.x)<m.w/2+.16&&oy+.02>=m.y-.05&&P.y-(was?.1:0)<=m.y&&(f===null||m.y>f)){f=m.y;P.on=m;if(m.crumble&&m.t<0){m.t=0;snd.sfx('crack')}}if(f!==null){P.y=f;P.vy=0;P.ground=true;P.coy=T.coyote;if(!was&&fall<-9)fx.dust(P.x,P.y,7)}}
  if(!L.lava&&(P.y<(L.pit??L.base(P.x,P.y)-7)||gr<0&&!climbZone()&&P.y>L.base(P.x,P.y)+13)){P.grav=1;P.inv=0;hurtPlayer(true);if(!P.dead){const c=CHECKS[check];let gx=c;for(const g of GROUND)if(g[0]+.8<P.x)gx=Math.max(gx,Math.min(P.x-1.5,g[1]-1.2));if(boss)gx=arena.back;P.x=gx;P.y=GROUND.find(g=>gx<=g[1])[2];P.vx=P.vy=0;if(L.chase&&!L.chase.up)chase.pos=Math.min(chase.pos,P.x-7);hero.reset=true}}
  CHECKS.forEach((c,i)=>{if(P.x>c&&i>check&&P.y>GROUND.find(g=>c<g[1])[2]-2)check=i});
  // weapons
  if(press.swap&&P.slots[1]&&P.fuse<=0){P.cur^=1;snd.sfx('pick');hud()}
  if(P.fuse>0){P.fuse-=dt;P.charge=Math.max(0,P.fuse/T.fuseTime);if(P.fuse<=0)hud()}else if(P.charge<1){P.charge=Math.min(1,P.charge+dt/T.fuseWait)}
  if(press.fuse&&P.slots[1]&&P.charge>=1&&P.fuse<=0){P.fuse=T.fuseTime;P.cool=0;snd.sfx('fuse');stop=.06;fx.light(P.x,P.y+1,30,'#8fe0ff');fx.spark(P.x,P.y+1,26,[.8,1.6,2.4],8,.5);hud()}
  const w=P.fuse>0?fused(...P.slots):WEAPONS[P.slots[P.cur]];
  if((I.fire||P.fuse>0)&&P.cool<=0&&P.dodge<0){P.cool=w.wait/who.rate;P.flash=.045;hero.kick=w.flame?.03:.09;const M=hero.muzzle;for(const t of thorns)if(!t.gone&&P.y<t.y+TALL&&P.y>t.y-1&&(t.x-P.x)*(t.x-M.x)<0)M.x=t.x;const far=mouse.on&&!P.prone&&Math.hypot(mouse.x-P.x,mouse.y-P.y-(gr<0?.45:1.25))>1.9,a0=far?Math.atan2(mouse.y-M.y,mouse.x-M.x):P.face>0?P.aim:PI-P.aim;snd.sfx(w.sfx||P.slots[P.cur]);if(P.fuse>0)shake=Math.max(shake,.1);
    for(let i=0;i<w.ways;i++){const a=a0+(i-(w.ways-1)/2)*w.fan+(Math.random()-.5)*(w.flame?.16:0)+(Math.random()+Math.random()-1)*who.scatter;shoot({x:M.x,y:M.y,vx:Math.cos(a)*w.speed+(w.flame?P.vx*.6:0),vy:Math.sin(a)*w.speed,life:w.life*(w.flame?.8+Math.random()*.4:1),dmg:w.dmg,r:w.r,len:w.len,pierce:w.pierce,flame:w.flame,burn:P.fuse>0&&P.slots.includes('flame'),home:w.home,col:w.col})}if(L.dark){if(!w.flame||Math.random()<.4){const c=w.col;fx.light(M.x+Math.cos(a0)*1.6,M.y+Math.sin(a0)*1.6,26,'#'+new THREE.Color(Math.min(1,c[0]),Math.min(1,c[1]),Math.min(1,c[2])).lerp(new THREE.Color('#fff'),.35).getHexString())}}else if(Math.random()<.4)fx.light(M.x,M.y,7,'#ffa040')}
  for(const p of picks)if(!p.gone&&Math.abs(p.x-P.x)<.7&&Math.abs(p.y-P.y-.8)<1.15){if(p.k==='health'){if(P.hp>=T.hearts)continue;P.hp=T.hearts}else{const have=P.slots.indexOf(p.k);if(have>=0)P.cur=have;else if(!P.slots[1]){P.slots[1]=p.k;P.cur=1}else P.slots[P.cur]=p.k;P.charge=1;if(!stats.tip){stats.tip=1;tip('Two weapons: Q swaps, E fuses them')}}
    p.gone=true;p.g.visible=false;snd.sfx('pick');fx.spark(p.x,p.y,18,HUE[p.k].map(v=>v*2),6,.5);hud()}}
let tipT=0;function tip(t){if(document.body.classList.contains('touch'))t='Two weapons: Swap changes, Fuse combines';$('tip').textContent=t;$('tip').hidden=false;tipT=5}

// ---- enemies ----
function enemy(e,dt){const dx=P.x-e.x,ad=Math.abs(dx);if(e.type!=='ember'&&e.type!=='rider'&&e.type!=='dangler'&&e.type!=='drone'&&e.type!=='gnat'&&e.y+.15<lava.y){e.gone=true;fx.boom(e.x,lava.y+.3,.8);fx.spark(e.x,lava.y+.2,12,[3,1.1,.2],7,.5);snd.sfx('sizzle');return}e.t+=dt;e.hitT-=dt;if(e.type!=='crawler'&&e.type!=='ember')e.cd-=dt*(D.rate-1);let vx=0;const near=ad<11&&!P.dead;
  if(e.type==='orb'){e.cx??=e.x;e.cy??=e.y;e.ang=(e.ang??Math.random()*6)+dt*2.3;const tx=clamp(P.x+e.s%3*1.5-1.5,e.cx-3,e.cx+3);vx=clamp((tx-e.x)*1.2,-2,2);e.x+=vx*dt;e.y=e.cy+Math.sin(e.t*1.7+e.s)*.45;e.cd-=dt;if(e.cd<=0){e.cd=2.6;if(near&&Math.abs(P.y-e.y)<8){const a=aimAt(e.x,e.y+.5);for(const q of[-.25,0,.25])enemyShot(e.x+Math.cos(a+q)*.6,e.y+.5+Math.sin(a+q)*.6,a+q,5.8);snd.sfx('eshot')}}}
  else if(e.type==='crawler'&&e.flip){e.cd-=dt;if(e.cd<=0){e.face=Math.sign(dx)||1;vx=e.face*5;const nx=e.x+vx*dt;if(L.roofs.some(g=>g[2]===e.fy&&nx>g[0]&&nx<g[1]))e.x=nx;else vx=0;if(P.grav>0&&ad<1.2&&P.y<e.y-2){e.flip=0;e.air=true;e.vy=0;e.vx=0}}}
  else if(e.type==='gnat'){const a=aimAt(e.x,e.y+.2),sp=5.2;e.vx+=(Math.cos(a)*sp-e.vx)*dt*1.7;e.vy+=(Math.sin(a)*sp+Math.sin(e.t*7+e.s)*2.4-e.vy)*dt*1.7;e.x+=e.vx*dt;e.y+=e.vy*dt;vx=e.vx;e.face=Math.sign(e.vx)||1;e.ang=clamp(Math.atan2(e.vy,Math.abs(e.vx)),-.8,.8);if(e.t>9)e.gone=true}
  else if(e.type==='ember'){if(e.peak===undefined){e.peak=e.y;e.cd=.3;e.y=lava.y-1}if(e.air){e.vy-=17*dt;e.y+=e.vy*dt;if(e.vy<0&&e.y<lava.y-.5){e.air=false;e.cd=1.5;fx.spark(e.x,lava.y+.1,8,[3,1.1,.2],5,.5)}}else{e.y=lava.y-1;if((e.cd-=dt)<=0&&ad<13){e.air=true;e.vy=Math.sqrt(34*Math.max(1,e.peak-e.y));fx.spark(e.x,lava.y+.1,12,[3,1.1,.2],6,.5);snd.sfx('sizzle')}}}
  else if(e.type==='egg'){if(!e.set){e.vy-=30*dt;const oy=e.y;e.y+=e.vy*dt;const f=floorAt(e.x,oy+.02,e.y,.2);if(f!==null){e.y=f;e.set=true;e.t=0;fx.dust(e.x,e.y,4)}}else if(e.t>2.6){e.gone=true;fx.boom(e.x,e.y+.4,.7);snd.sfx('crack');addEnemy('crawler',e.x,e.y,{cd:.3})}}
  else if(e.type==='dangler'){if(e.top===undefined){e.top=e.y;e.cd=.4}e.cd-=dt;if(!e.drop&&e.cd<=0&&ad<1.7&&P.y<e.y&&!P.dead){e.drop=true;e.to=Math.max(P.y+.15,e.top-7);e.vy=0;e.hold=.55;snd.sfx('dodge')}
    if(e.drop){if(e.y>e.to){e.vy-=42*dt;e.y=Math.max(e.to,e.y+e.vy*dt)}else if((e.hold-=dt)<=0){e.drop=false;e.cd=1.1}}else if(e.y<e.top)e.y=Math.min(e.top,e.y+2.6*dt);else e.y=e.top+Math.sin(e.t*2)*.02}
  else if(e.type==='stalker'){const lit=inBeam(e.x,e.y+1)||hallLit(e.x,e.y);if(lit&&!stats.stalk&&ad<8){stats.stalk=1;tip('Stalkers freeze in the light. Keep them lit!')}e.face=Math.sign(dx)||1;if(e.air){e.vy-=34*dt;const oy=e.y;e.y+=e.vy*dt;e.x+=e.vx*dt;vx=e.vx;const f=e.vy<0?floorAt(e.x,oy+.02,e.y,.2):null;if(f!==null){e.y=f;e.air=false}}
    else if(!lit&&ad<12&&ad>.2&&!P.dead&&Math.abs(P.y-e.y)<9){vx=e.face*6.3*(D.shot);const nx=e.x+vx*dt;if(floorAt(nx,e.y+.1,e.y-.1,.1)===null){if(Math.abs(P.y-e.y)<3&&ad>2.4){e.air=true;e.vy=9;e.vx=e.face*6.6}else vx=0}else e.x=nx}if(e.y<L.base(P.x,P.y)-9)e.gone=true}
  else if(e.type==='rider'){if(e.side===undefined){e.side=1;e.x=camX+13;e.cd=2.2;e.n=0}const tx=P.x+e.side*5.6,ty=L.base(P.x,P.y)+3.1+Math.sin(e.t*1.9)*.5;e.vx+=clamp((tx-e.x)*2.4-e.vx,-13*dt,13*dt);e.vx=clamp(e.vx,-8.5,8.5);e.x+=e.vx*dt;vx=e.vx;e.y+=clamp((ty-e.y)*2,-3,3)*dt;e.face=Math.sign(dx)||1;e.cd-=dt;if(e.cd<=0&&near){enemyShot(e.x+e.face*1.1,e.y-.15,aimAt(e.x+e.face*1.1,e.y-.15),7.4);snd.sfx('eshot');e.n++;if(e.n%3)e.cd=.2;else{e.cd=2.2;if(e.n%6===0)e.side*=-1}}}
  else if(e.type==='spitter'){e.face=Math.sign(dx)||1;e.cd-=dt;if(e.cd<=0){e.cd=2.5;if(ad<10.5&&!P.dead){const t=1.15,g=13,x0=e.x+e.face*.25,y0=e.y+1.35;shoot({x:x0,y:y0,vx:(P.x+P.vx*.25-x0)/t,vy:(P.y+.2-y0)/t+g*t/2,life:4,r:.19,len:.4,enemy:1,grav:g,col:[1,.16,.55]});snd.sfx('eshot');fx.spark(x0,y0,6,[1.6,.3,.9],4,.3)}}}
  else if(e.type==='husk'||e.type==='shield'){e.face=Math.sign(dx)||1;e.cd-=dt;if(e.cd<.35&&e.cd>0){if(!e.warn){e.warn=true}}else if(ad>(e.type==='shield'?2.4:5.5))vx=e.face*(e.type==='shield'?1.8:2.3);if(vx&&!(e.flip?L.roofs:GROUND.concat(PLATS)).some(g=>g[2]===e.fy&&e.x+vx*.2>g[0]+.3&&e.x+vx*.2<g[1]-.3))vx=0;e.x+=vx*dt;if(e.cd<=0){e.cd=1.7+Math.random()*.9;e.warn=false;if(near){enemyShot(e.x+e.face*.85,e.y+(e.flip?e.h-1.13:1.13),e.face>0?0:PI,7.5);snd.sfx('eshot')}}}
  else if(e.type==='crawler'){if(e.air){e.vy-=34*dt;const oy=e.y;e.y+=e.vy*dt;e.x+=e.vx*dt;vx=e.vx;const f=e.vy<0?floorAt(e.x,oy+.02,e.y,.2):null;if(f!==null){e.y=f;e.air=false;e.cd=.35}}else{e.cd-=dt;if(e.cd<=0){e.face=Math.sign(dx)||1;vx=e.face*5.6;if(ad<3.3&&ad>1&&!P.dead){e.air=true;e.vy=8.5;e.vx=e.face*6.4}}e.x+=vx*dt;if(floorAt(e.x,e.y+.1,e.y-.1,.1)===null&&!e.air){e.air=true;e.vy=7.5;e.vx=e.face*6.4}}if(e.y<L.base(P.x,P.y)-9)e.gone=true}
  else if(e.type==='drone'){e.cd-=dt;const tx=P.x+Math.sin(e.t*.9+e.s)*3.4,bs=L.base(P.x,P.y),ty=bs+(P.y-bs)*(climbZone()?1:.4)+4.4+Math.sin(e.t*2.1+e.s)*.3;vx=clamp((tx-e.x)*1.4,-3.6,3.6);e.x+=vx*dt;e.y+=clamp((ty-e.y)*1.5,-3,3)*dt;e.face=Math.sign(dx)||1;if(e.cd<=0){e.cd=1.9;if(ad<6&&!P.dead){enemyShot(e.x,e.y-.1,aimAt(e.x,e.y),5.4);snd.sfx('eshot')}}}
  else{e.face=Math.sign(dx)||1;e.cd-=dt;const my=e.flip?e.h-.98:.98,a=Math.atan2(P.y+.9-e.y-my,Math.abs(dx));e.ang=(e.ang||0)+(clamp(a,e.flip?-1.2:-1.1,e.flip?1.1:1.2)-(e.ang||0))*Math.min(1,dt*3);e.open=clamp((e.open||0)+(e.cd<.8?4:-3)*dt,0,1);if(e.cd<=0&&near){const g=e.ang,A=e.face>0?g:PI-g;enemyShot(e.x+Math.cos(A)*.7,e.y+my+Math.sin(A)*.7,A,7);snd.sfx('eshot');e.n=(e.n||0)+1;e.cd=e.n%3?.17:2.3}}
  e.g.scale.y=e.flip?-1:1;e.g.position.set(e.x,e.y+(e.flip?e.h:0),e.type==='drone'||e.type==='rider'?.1:.2);e.turn=(e.turn??e.face)+(e.face-(e.turn??e.face))*Math.min(1,dt*14);e.g.rotation.y=(1-e.turn)*PI/2;e.g.userData.anim?.(dt,vx*e.face,e);setFlash(e,e.hitT>0);
  if(!P.dead&&Math.abs(dx)<e.hw+.2&&e.y<P.y+(P.prone?.5:1.6)&&e.y+e.h>P.y+.1)hurtPlayer()}
function addEnemy(type,x,y,o={}){const S=SPEC[type];ents.push({type,x,y,fy:y,hp:S.hp*D.hp,hw:S.hw,h:S.h,t:0,s:x,cd:1+Math.random(),face:-1,hitT:0,vx:0,vy:0,g:getEnemy(type),...o});const e=ents[ents.length-1];if(o.flip)e.y=y-S.h;if(type==='shield'){e.sh=9*D.hp;e.g.userData.shield.visible=true}}

// ---- boss ----
const BS=1.32;
// homing shots bend toward the nearest target
const parts=()=>{if(!boss||boss.phase!=='fight')return[];if(arena.kind==='warden')return[[boss.x,boss.y+1.9]];if(arena.kind==='hunters')return boss.h.filter((h,i)=>boss.eyes[i]>0).map(h=>[h.x,h.y+1.35]);const E=bossG.userData,o=E.eyes.filter((e,i)=>boss.eyes[i]>0).map(e=>onPlane(e[0]));return o.length?o:[onPlane(E.core)]};
function steer(s,dt){let b=null,d=81;const see=(x,y)=>{const q=(x-s.x)**2+(y-s.y)**2;if(q<d){d=q;b=[x,y]}};for(const e of ents)if(!e.gone)see(e.x,e.y+e.h*.55);for(const[x,y]of parts())see(x,y);if(!b)return;const a=Math.atan2(s.vy,s.vx),w=Math.atan2(b[1]-s.y,b[0]-s.x)-a,D=Math.atan2(Math.sin(w),Math.cos(w)),n=a+clamp(D,-s.home*dt,s.home*dt),v=Math.hypot(s.vx,s.vy);s.vx=Math.cos(n)*v;s.vy=Math.sin(n)*v}
// a beaten boss opens the way on, and the last one ends the stage
function bossDown(){bossG.visible=false;beams=[];$('bossbar').hidden=true;done++;snd.sfx('win');if(ARENAS[done]){boss=null;arena=null;P.lives++;P.hp=T.hearts;tip('Extra life! Keep going right');hud()}else{boss.phase='dead';winT=.01}}
function startBoss(){arena=ARENAS[done];$('bossname').textContent=arena.name;if(arena.kind==='carrier'){startCarrier();return}if(arena.kind==='warden'){startWarden();return}if(arena.kind==='engine'){startEngine();return}if(arena.kind==='queen'){startQueen();return}if(arena.kind==='hunters'){startHunters();return}if(arena.kind==='core'){startCore();return}bossG=bossModel.gate??=(()=>{const g=makeBoss();scene.add(g);return g})();bossG.scale.setScalar(BS);bossG.visible=true;bossG.userData.eyes.forEach(e=>{e[0].visible=e[1].visible=true});boss={y:-9,t:0,cd:2.8,n:0,hitT:0,eyes:[44,44,44],core:130,max:262,phase:'rise'};snd.sfx('roar');snd.boss.on=true;shake=.9;$('bossbar').hidden=false;hud()}
// where a boss part appears on the plane that bullets fly in
const tmp=V(0,0);function onPlane(o){bossG.updateMatrixWorld();o.getWorldPosition(tmp);const k=cam.position.z/(cam.position.z-tmp.z);return[cam.position.x+(tmp.x-cam.position.x)*k,cam.position.y+(tmp.y-cam.position.y)*k]}
function bossStep(dt){const b=boss,left=b.eyes.filter(h=>h>0).length;b.t+=dt;b.hitT-=dt;
  if(b.phase==='rise'){b.y+=(1.5-b.y)*Math.min(1,dt*2.2);shake=Math.max(shake,.12);if(b.t>2.4)b.phase='fight'}
  const sway=Math.sin(b.t*.9);bossG.position.set(arena.ox+105.7+Math.sin(b.t*.6)*.25+(b.hitT>0?.05:0),arena.oy+b.y+sway*.28,-1);bossG.rotation.z=sway*.025;
  const core=bossG.userData.core;core.visible=b.phase==='fight';core.material.opacity=left?.25+.3*(b.cd<.5):.7+.3*Math.sin(b.t*9);
  if(b.phase==='dying'){b.die-=dt;b.y-=dt*1.1;shake=Math.max(shake,.25);if((b.next-=dt)<0){b.next=.16;fx.boom(arena.ox+103.4+Math.random()*4.4,arena.oy+b.y+Math.random()*5-.6,1+Math.random()*1.4);snd.sfx('boom')}if(b.die<=0){fx.boom(arena.ox+105,arena.oy+2,4);bossDown()}return}
  if(b.phase!=='fight')return;b.cd-=dt;const[mx,my]=onPlane(core),fast=1+(3-left)*.22;
  if(b.burst>0&&(b.bt-=dt)<=0){b.burst--;b.bt=.13;enemyShot(mx,my,PI+.62-b.burst*.135,6.4,.12);snd.sfx('eshot')}
  if(b.cd<=0&&!P.dead){const k=b.n++%3;if(k===0){const a=aimAt(mx,my);for(let i=-2;i<=2;i++)enemyShot(mx,my,a+i*.2,6.6,.13);snd.sfx('eshot');b.cd=2.1/fast}else if(k===1){b.burst=10;b.bt=0;b.cd=3/fast}else{for(let i=0;i<(left<2?2:1);i++)if(ents.length<4)addEnemy('crawler',arena.ox+102.2-i*.9,arena.oy+4,{air:true,vy:4,vx:-4-i*2});snd.sfx('roar');b.cd=2.6/fast}}
  if(!P.dead&&P.x>arena.ox+101.2&&P.y<arena.oy+3)hurtPlayer()}
function bossHit(s){const b=boss;if(b.phase!=='fight')return false;const E=bossG.userData.eyes;for(let i=0;i<3;i++)if(b.eyes[i]>0){const[x,y]=onPlane(E[i][0]);if(Math.hypot(s.x-x,s.y-y)<[.62,.5,.4][i]+s.r){if(s.pierce){s.hit??=new Set;if(s.hit.has(i))continue;s.hit.add(i)}b.eyes[i]-=s.dmg;b.hitT=.05;E[i][0].scale.set(1.25,.95,.8);setTimeout(()=>E[i][0].scale.set(1.1,.8,.7),60);fx.spark(s.x,s.y,2,[2.4,.4,1.4],6,.25);snd.sfx('hit');if(b.eyes[i]<=0){E[i][0].visible=E[i][1].visible=false;fx.boom(x,y,1.7);snd.sfx('boom');snd.sfx('roar');shake=.6;stop=.08;stats.score+=500;if(b.eyes.every(h=>h<=0)){tip('Its throat is open. Watch for surges!');b.surge=true;lava.t=0}}hud();return!s.pierce}}
  if(b.eyes.every(h=>h<=0)){const[x,y]=onPlane(bossG.userData.core);if(Math.hypot(s.x-x,s.y-y)<.85+s.r){if(s.pierce){s.hit??=new Set;if(s.hit.has('c'))return false;s.hit.add('c')}b.core-=s.dmg;b.hitT=.05;fx.spark(s.x,s.y,3,[3,1.2,.5],7,.3);snd.sfx('hit');if(b.core<=0){b.phase='dying';b.surge=false;b.die=2.8;b.next=0;stats.score+=3000;shots=shots.filter(q=>!q.enemy);ents.forEach(e=>damage(e,99));snd.sfx('roar');snd.boss.on=false}hud();return!s.pierce}}return false}

// ---- drone carrier: two engine bulbs, then the core underneath ----
const CS=1.05,CORE=220;
function startCarrier(){bossG=bossModel.carrier??=(()=>{const g=makeCarrier();scene.add(g);return g})();bossG.scale.setScalar(CS);bossG.visible=true;const U=bossG.userData;U.eyes.forEach(e=>e[0].visible=e[1].visible=true);U.core.visible=U.coreGlow.visible=false;boss={x:226,y:9,vx:0,tx:213,ty:6.1,t:0,cd:1.4,n:0,hitT:0,eyes:[70,70],core:CORE,max:140+CORE,phase:'rise',act:null};snd.sfx('roar');snd.boss.on=true;shake=.7;$('bossbar').hidden=false;hud()}
function carrierStep(dt){const b=boss,U=bossG.userData,left=b.eyes.filter(h=>h>0).length;b.t+=dt;b.hitT-=dt;U.fans.forEach((f,i)=>f.rotation.y+=dt*(b.eyes[i]>0?26:7));
  const go=(max,k=2.2)=>{const w=clamp((b.tx-b.x)*k,-max,max);b.vx+=clamp(w-b.vx,-14*dt,14*dt);b.x+=b.vx*dt;b.y+=(b.ty+Math.sin(b.t*1.7)*.16-b.y)*Math.min(1,dt*2)};
  bossG.position.set(b.x+(b.hitT>0?.04:0),b.y,-.6);bossG.rotation.z=-b.vx*.018+(left===1?(b.eyes[0]>0?-.07:.07):0)+Math.sin(b.t*1.3)*.012;
  if(b.phase==='dying'){b.die-=dt;b.vx*=.98;b.x+=b.vx*dt;b.vy=(b.vy||0)-3.2*dt;b.y+=b.vy*dt;bossG.rotation.z=-(2.6-b.die)*.12;shake=Math.max(shake,.25);if((b.next-=dt)<0){b.next=.13;fx.boom(b.x+(Math.random()-.5)*8,b.y+Math.random()*2-.4,1+Math.random()*1.3);snd.sfx('boom')}if(b.die<=0){for(let i=-2;i<=2;i++)fx.boom(b.x+i*1.9,Math.max(1,b.y),3);shake=1;bossDown()}return}
  if(b.phase==='rise'){go(9);if(b.t>2.3)b.phase='fight';return}
  U.core.visible=U.coreGlow.visible=!left;if(!left)U.core.scale.setScalar(1+.08*Math.sin(b.t*10));
  const quick=1+(2-left)*.2;b.cd-=dt;beams=[];const gun=()=>[b.x,b.y-1];
  if(!b.act&&b.cd<=0&&!P.dead){const list=left?['bombs','fan','gnats','fan']:['beam','bombs','gnats','beam','fan'];b.act=list[b.n++%list.length];b.at=0;b.k=0;if(b.act==='bombs')b.tx=b.x>210?218.4:201.6}
  b.at+=dt;const end=c=>{b.act=null;b.cd=c/quick};
  if(b.act==='bombs'){if(b.at<.9)go(9,4);else{if(!b.k){b.k=1;b.tx=b.x>210?201.6:218.4;b.drop=0}go(6.6*quick,6);if((b.drop-=dt)<=0){b.drop=.3;shoot({x:b.x,y:b.y-1.1,vx:b.vx*.25,vy:-1,life:4,r:.18,len:.4,enemy:1,grav:12,col:[1,.16,.55]});snd.sfx('eshot')}if(Math.abs(b.tx-b.x)<.5||b.at>4.5)end(1.1)}}
  else if(b.act==='fan'){b.tx=clamp(P.x+(P.x>210?-4:4),204,216);go(4.5);if(b.at>.7+b.k*.55){b.k++;const[x,y]=gun(),a=aimAt(x,y),n=left?1:2;for(let i=-n;i<=n;i++)enemyShot(x,y,a+i*.21,6.8,.13);snd.sfx('eshot')}if(b.k>=3)end(1.3)}
  else if(b.act==='gnats'){b.tx=210;go(4);if(b.at>.5+b.k*.3){b.k++;if(ents.length<6)addEnemy('gnat',b.x+(b.k-2)*1.1,b.y-1.3,{vy:-3,vx:(b.k-2)*3});snd.sfx('eshot')}if(b.k>=3)end(1.8)}
  else if(b.act==='beam'){const[x,y]=gun();if(b.at<1.05){if(!b.k){b.k=1;snd.sfx('charge')}if(b.at<.65)b.tx=P.x;go(5,3);beams=[{x,y0:y,y1:0,w:.22,on:false}]}else if(b.at<2.9){if(b.k===1){b.k=2;b.dir=P.x>b.x?1:-1;snd.sfx('beam')}b.vx+=(b.dir*3.5*quick-b.vx)*dt*5;b.x=clamp(b.x+b.vx*dt,200.5,219.5);beams=[{x:b.x,y0:b.y-1,y1:0,w:.26,on:true}];shake=Math.max(shake,.1);if(Math.random()<.5)fx.spark(b.x,.1,2,[2,.5,1.4],6,.3);if(!P.dead&&Math.abs(P.x-b.x)<.42&&P.y<b.y-1)hurtPlayer()}else end(1.5)}
  else{b.tx=210+Math.sin(b.t*.7)*5;go(3.2)}}
function carrierHit(s){const b=boss,U=bossG.userData;if(b.phase!=='fight')return false;const left=b.eyes.some(h=>h>0);for(let i=0;i<3;i++){if(i<2?b.eyes[i]<=0:left)continue;const o=i<2?U.eyes[i][0]:U.core,[x,y]=onPlane(o);if(Math.hypot(s.x-x,s.y-y)>.62+s.r)continue;if(s.pierce){s.hit??=new Set;if(s.hit.has(i))continue;s.hit.add(i)}b.hitT=.05;fx.spark(s.x,s.y,2,[2.4,.4,1.4],6,.25);snd.sfx('hit');
    if(i<2){b.eyes[i]-=s.dmg;if(b.eyes[i]<=0){U.eyes[i][0].visible=U.eyes[i][1].visible=false;fx.boom(x,y,2);snd.sfx('boom');snd.sfx('roar');shake=.6;stop=.08;stats.score+=800;if(b.eyes.every(h=>h<=0)){tip('The core is open. Dodge through the beam!');b.act=null;b.cd=1.2}}}
    else{b.core-=s.dmg;if(b.core<=0){b.phase='dying';b.die=2.6;b.next=0;beams=[];stats.score+=5000;shots=shots.filter(q=>!q.enemy);ents.forEach(e=>damage(e,99));snd.sfx('roar');snd.boss.on=false}}hud();return!s.pierce}return false}

// ---- the Warden: a giant shieldbearer that leaps, charges and fires ----
const WS=1.95;
function startWarden(){bossG=bossModel.warden??=(()=>{const g=makeShield();scene.add(g);return g})();bossG.scale.setScalar(WS);bossG.visible=true;bossG.userData.shield.visible=true;boss={x:99.4,y:11,vx:0,vy:0,face:-1,turn:-1,t:0,cd:1.2,n:0,hitT:0,eyes:[60],core:150,max:210,air:true,phase:'rise',act:null,at:0,white:false};snd.sfx('roar');snd.boss.on=true;shake=.5;$('bossbar').hidden=false;hud()}
function wave(x,y){for(const s of[-1,1])shoot({x:x+s*.7,y:y+.34,vx:s*8,vy:0,life:1.6,r:.24,len:.6,enemy:1,col:[1,.16,.55]});fx.dust(x-1,y,9);fx.dust(x+1,y,9);snd.sfx('boom');shake=Math.max(shake,.5)}
function wardenStep(dt){const b=boss,lo=arena.min+.8,hi=arena.max-.3,e={g:bossG,white:b.white};b.t+=dt;b.hitT-=dt;let walk=0;const dx=P.x-b.x,ad=Math.abs(dx);
  if(b.phase==='dying'){b.die-=dt;shake=Math.max(shake,.2);bossG.rotation.z=-(1.6-b.die)*.75*b.turn;if((b.next-=dt)<0){b.next=.15;fx.boom(b.x+(Math.random()-.5)*2,b.y+Math.random()*3,1+Math.random());snd.sfx('boom')}if(b.die<=0){bossG.rotation.z=0;setFlash(e,false);b.white=false;fx.boom(b.x,b.y+1.4,3.4);bossDown()}return}
  if(b.air){b.vy-=30*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y<=0&&b.vy<0){b.y=0;b.air=false;b.vx=0;wave(b.x,0);if(b.phase==='rise'){b.phase='fight';tip('Break the shield, or hit from behind')}b.act=null;b.cd=b.eyes[0]>0?1.1:.75}}
  else if(b.phase==='fight'){const mad=b.eyes[0]<=0||b.core<75;
    if(!b.act){b.face=Math.sign(dx)||1;b.cd-=dt;if(ad>3)walk=b.face*1.7;if(b.cd<=0&&!P.dead){b.act=['leap','burst','charge'][b.n++%3];b.at=0;b.k=0;if(b.act==='charge')snd.sfx('charge')}}
    else{b.at+=dt;
      if(b.act==='leap'){if(b.at>.5){const t=.86;b.vy=15*t;b.vx=clamp((clamp(P.x,lo,hi)-b.x)/t,-10,10);b.air=true;snd.sfx('dodge')}}
      else if(b.act==='burst'){b.face=Math.sign(dx)||1;if(b.at>.45+b.k*.3){const x=b.x+b.face*1.6,y=b.y+2.1,a=aimAt(x,y);for(const q of mad?[-.26,0,.26]:[-.13,.13])enemyShot(x,y,a+q,7,.13);snd.sfx('eshot');b.k++}if(b.k>=(mad?4:3)){b.act=null;b.cd=1}}
      else if(b.at>.75){if(!b.k){b.k=1;b.dir=b.face;snd.sfx('roar')}walk=b.dir*(mad?10:8.4);const x=b.x+walk*dt;if(x<lo||x>hi){b.act=null;b.cd=1.35;wave(b.x,0);walk=0}}}
    b.x=clamp(b.x+walk*dt,lo,hi)}
  b.turn+=(b.face-b.turn)*Math.min(1,dt*9);const crouch=(b.act==='leap'&&!b.air)||(b.act==='charge'&&b.at<.75);bossG.scale.set(WS,WS*(crouch?.9:1),WS);bossG.position.set(b.x+(crouch?Math.sin(time*60)*.04:0),b.y,.1);bossG.rotation.y=(1-b.turn)*PI/2;bossG.userData.anim(dt,walk*b.face/WS,b);setFlash(e,b.hitT>0);b.white=e.white;
  if(!P.dead&&ad<.95&&b.y<P.y+(P.prone?.5:1.6)&&b.y+3.2>P.y+.1)hurtPlayer()}
function wardenHit(s){const b=boss;if(b.phase!=='fight')return false;const once=k=>{if(!s.pierce)return true;s.hit??=new Set;if(s.hit.has(k))return false;s.hit.add(k);return true};
  if(b.eyes[0]>0&&s.vx*b.face<0&&Math.abs(s.x-b.x-b.face*1.75)<.42+s.r&&s.y>b.y+.1&&s.y<b.y+3.4&&Math.abs(s.vy)<Math.abs(s.vx)*1.8){if(!once('s'))return false;b.eyes[0]-=s.dmg;fx.spark(s.x,s.y,3,[.5,1.3,2.2],6,.2);snd.sfx('hit');if(b.eyes[0]<=0){bossG.userData.shield.visible=false;fx.boom(b.x+b.face*1.6,b.y+1.7,1.9);snd.sfx('crack');snd.sfx('roar');shake=.5;stop=.07;stats.score+=500;b.act=null;b.cd=1.3}hud();return!s.pierce}
  if(Math.abs(s.x-b.x)<.62+s.r&&s.y>b.y&&s.y<b.y+3.5){if(!once('b'))return false;b.core-=s.dmg;b.hitT=.04;fx.spark(s.x,s.y,2,[2.4,.4,1.4],6,.25);snd.sfx('hit');if(b.core<=0){b.phase='dying';b.die=1.6;b.next=0;stats.score+=2000;shots=shots.filter(q=>!q.enemy);ents.forEach(e=>damage(e,99));snd.sfx('roar');snd.boss.on=false}hud();return!s.pierce}return false}

// ---- the Iron Maw: the engine itself. Lasers at two heights, mortars, and a ram ----
const EX=204.2;
function startEngine(){bossG=bossModel.engine??=(()=>{const g=makeEngine();scene.add(g);return g})();bossG.visible=true;const U=bossG.userData;U.eyes.forEach(e=>e[0].visible=e[1].visible=true);U.core.visible=U.coreGlow.visible=false;U.door.visible=true;boss={x:EX+16,y:0,t:0,cd:1.2,n:0,hitT:0,eyes:[75,75],core:210,max:360,phase:'rise',act:null,at:0,k:0,push:0};snd.sfx('roar');snd.boss.on=true;shake=.6;$('bossbar').hidden=false;hud()}
function engineStep(dt){const b=boss,U=bossG.userData,left=b.eyes.filter(h=>h>0).length,quick=1+(2-left)*.18;b.t+=dt;b.hitT-=dt;beams=[];
  if(b.phase==='rise'){b.x+=(EX-b.x)*Math.min(1,dt*2.6);if(b.t>2.3){b.phase='fight';b.x=EX}}
  bossG.position.set(b.x+b.push+(b.hitT>0?.05:0),Math.sin(b.t*19)*.025,-.5);
  if(b.phase==='dying'){b.die-=dt;b.x+=dt*(3.2-b.die)*1.6;shake=Math.max(shake,.3);if((b.next-=dt)<0){b.next=.12;fx.boom(b.x+Math.random()*7,Math.random()*5,1+Math.random()*1.6);snd.sfx('boom')}if(b.die<=0){for(let i=0;i<4;i++)fx.boom(b.x+i*1.8,2,3.4);shake=1;bossDown()}return}
  if(b.phase!=='fight')return;U.core.visible=U.coreGlow.visible=!left;U.door.visible=!!left;if(!left)U.core.scale.set(.6,1+.08*Math.sin(b.t*9),1+.08*Math.sin(b.t*9));
  if(!b.act){b.cd-=dt;if(b.cd<=0&&!P.dead){const list=left?['high','mortar','low','gnats','ram','mortar']:['high','low','mortar','ram','low','high','mortar'];b.act=list[b.n++%list.length];b.at=0;b.k=0;if(b.act==='high'||b.act==='low')snd.sfx('charge');if(b.act==='ram')snd.sfx('alarm')}}
  b.at+=dt;const end=c=>{b.act=null;b.cd=c/quick},front=b.x+b.push-.5;
  if(b.act==='high'||b.act==='low'){const y=b.act==='high'?1.15:.35,on=b.at>1.05,len=b.act==='high'?.75:.42;if(b.at>1.05+len){beams=[];end(.8)}else{beams=[{y,x0:arena.min-6,x1:front,on,w:.13}];if(on){if(!b.k){b.k=1;snd.sfx('beam')}shake=Math.max(shake,.12);if(!P.dead&&P.x<front&&(b.act==='high'?P.y+(P.prone?.5:1.6)>1.02&&P.y<1.25:P.y<.46))hurtPlayer()}}}
  else if(b.act==='mortar'){const n=left?4:6;if(b.at>.35+b.k*.24){const t=1.35,g=13,x0=front+4.6,y0=6.4,tx=clamp(P.x+(b.k-(n-1)/2)*2.1,arena.min,arena.max);shoot({x:x0,y:y0,vx:(tx-x0)/t,vy:-y0/t+g*t/2,life:4,r:.2,len:.4,enemy:1,grav:g,col:[1,.16,.55]});snd.sfx('eshot');b.k++}if(b.k>=n)end(1.5)}
  else if(b.act==='gnats'){if(b.at>.4+b.k*.3){b.k++;if(ents.length<5)addEnemy('gnat',front+.6,3+b.k*.3,{vx:-5,vy:2})}if(b.k>=3)end(1.7)}
  else if(b.act==='ram'){const T=b.at;if(T<1)b.push=.7*T+Math.sin(T*60)*.05;else if(T<1.3)b.push=.7-(T-1)/.3*6.9;else if(T<1.9){if(!b.k){b.k=1;shake=.8;snd.sfx('boom')}b.push=-6.2}else if(T<3)b.push=-6.2*(1-(T-1.9)/1.1);else{b.push=0;end(.8)}}
  if(!P.dead&&P.x>b.x+b.push-.75){if(P.y<4.6)hurtPlayer();P.x=Math.max(arena.min,b.x+b.push-.75)}}
function engineHit(s){const b=boss,U=bossG.userData;if(b.phase!=='fight')return false;const left=b.eyes.some(h=>h>0);
  for(let i=0;i<3;i++){if(i<2?b.eyes[i]<=0:left)continue;const[x,y]=onPlane(i<2?U.eyes[i][0]:U.core);if(Math.hypot(s.x-x,s.y-y)>(i<2?.62:.9)+s.r)continue;if(s.pierce){s.hit??=new Set;if(s.hit.has(i))continue;s.hit.add(i)}b.hitT=.05;fx.spark(s.x,s.y,2,[2.4,.4,1.4],6,.25);snd.sfx('hit');
    if(i<2){b.eyes[i]-=s.dmg;if(b.eyes[i]<=0){U.eyes[i][0].visible=U.eyes[i][1].visible=false;fx.boom(x,y,2);snd.sfx('boom');snd.sfx('roar');shake=.6;stop=.08;stats.score+=800;if(b.eyes.every(h=>h<=0)){tip('The furnace is open. Shoot inside!');fx.boom(x,2,2.4)}}}
    else{b.core-=s.dmg;if(b.core<=0){b.phase='dying';b.die=3;b.next=0;b.push=0;beams=[];stats.score+=6000;shots=shots.filter(q=>!q.enemy);ents.forEach(e=>damage(e,99));snd.sfx('roar');snd.boss.on=false}}hud();return!s.pierce}
  // armour stops everything else
  if(s.x>b.x+b.push-.2&&s.y<4.9&&s.y>-3){fx.spark(s.x,s.y,1,[1,.9,.6],4,.15);return true}return false}

// ---- the Hive Queen: swoops, stings, and drops eggs that hatch ----
const QS=1.12;
function startQueen(){bossG=bossModel.queen??=(()=>{const g=makeQueen();scene.add(g);return g})();bossG.visible=true;bossG.scale.setScalar(QS);const U=bossG.userData;U.eyes.forEach(e=>e[0].visible=e[1].visible=true);U.core.visible=U.coreGlow.visible=false;boss={x:arena.ox+15,y:arena.oy+8,vx:0,vy:0,tx:arena.ox+4,ty:arena.oy+4.6,face:-1,turn:-1,t:0,cd:1.2,n:0,hitT:0,eyes:[95,95],core:270,max:460,phase:'rise',act:null,at:0,k:0,tilt:0};snd.sfx('roar');snd.boss.on=true;shake=.6;$('bossbar').hidden=false;hud()}
function queenStep(dt){const b=boss,U=bossG.userData,ox=arena.ox,oy=arena.oy,left=b.eyes.filter(h=>h>0).length,quick=1+(2-left)*.2;b.t+=dt;b.hitT-=dt;
  const fly=(max,k=2.4)=>{b.vx+=clamp(clamp((b.tx-b.x)*k,-max,max)-b.vx,-22*dt,22*dt);b.vy+=clamp(clamp((b.ty+Math.sin(b.t*2.1)*.25-b.y)*k,-max,max)-b.vy,-22*dt,22*dt);b.x+=b.vx*dt;b.y+=b.vy*dt};
  U.wings.forEach(([h,s],i)=>{h.rotation.x=s*(.25+Math.sin(b.t*62+i)*.55)*(b.phase==='dying'?.3:1)});b.turn+=(b.face-b.turn)*Math.min(1,dt*7);b.tilt+=((b.act==='swoop'&&b.k===1?.35:0)-b.tilt)*Math.min(1,dt*6);
  bossG.position.set(b.x+(b.hitT>0?.05:0),b.y,-.3);bossG.rotation.set(0,(1+b.turn)*PI/2,b.tilt+Math.sin(b.t*2.1)*.04);
  if(b.phase==='dying'){b.die-=dt;b.vy-=5*dt;b.y=Math.max(oy+1.2,b.y+b.vy*dt);b.x+=Math.sin(b.t*9)*dt*2;shake=Math.max(shake,.22);if((b.next-=dt)<0){b.next=.13;fx.boom(b.x+(Math.random()-.5)*4,b.y+(Math.random()-.5)*2.4,1+Math.random()*1.3);snd.sfx('boom')}if(b.die<=0){for(let i=-1;i<2;i++)fx.boom(b.x+i*1.6,b.y,3);shake=1;bossDown()}return}
  if(b.phase==='rise'){fly(9);if(b.t>2.1)b.phase='fight';return}
  U.core.visible=U.coreGlow.visible=!left;if(!left)U.core.scale.set(1+.07*Math.sin(b.t*10),1+.07*Math.sin(b.t*10),.8);
  b.at+=dt;const end=c=>{b.act=null;b.cd=c/quick},head=()=>[b.x+b.face*1.9,b.y-.2];
  if(!b.act){b.cd-=dt;b.face=Math.sign(P.x-b.x)||1;b.tx=ox+(P.x>ox?-4.6:4.6)+Math.sin(b.t*.8);b.ty=oy+(left?4.5:3.7);fly(5.5);if(b.cd<=0&&!P.dead){b.act=['sting','swoop','eggs','sting','rain','swoop'][b.n++%6];b.at=0;b.k=0;if(b.act==='swoop')snd.sfx('charge')}}
  else if(b.act==='sting'){b.face=Math.sign(P.x-b.x)||1;fly(3);if(b.at>.45+b.k*.42/quick){const[x,y]=head(),a=aimAt(x,y),n=left===2?1:2;for(let i=-n;i<=n;i++)enemyShot(x,y,a+i*.19,7,.12);snd.sfx('eshot');b.k++}if(b.k>=3)end(1.1)}
  else if(b.act==='swoop'){if(b.k===0){b.dir??=b.x>ox?-1:1;b.face=b.dir;b.tx=ox-b.dir*6.6;b.ty=oy+3.2;fly(9,4);if(b.at>.95){b.k=1;b.sx=b.x;snd.sfx('dodge')}}
    else{const v=(left?11:13.5)*b.dir;b.vx=v;b.x+=v*dt;const u=clamp((b.x-(ox-b.dir*6.6))/(13.2*b.dir),0,1);b.y=oy+3.2-Math.sin(u*PI)*1.75;b.vy=0;if(u>=1){b.dir=undefined;end(1.1)}}}
  else if(b.act==='eggs'){b.tx=ox+Math.sin(b.at*2.2)*5;b.ty=oy+4.8;fly(7);if(b.at>.5+b.k*.5){b.k++;if(ents.length<4){addEnemy('egg',b.x-b.face*2.4,b.y-1.6,{vy:-1})}snd.sfx('eshot')}if(b.k>=(left?2:3))end(1.3)}
  else{b.tx=ox+(P.x>ox?-3:3);b.ty=oy+5.2;fly(5);if(b.at>.5+b.k*.2){b.k++;const x0=b.x-b.face*2.6,y0=b.y-1.4,t=1.3,g=13,tx=clamp(P.x+(b.k-3)*1.9,arena.min,arena.max);shoot({x:x0,y:y0,vx:(tx-x0)/t,vy:(oy-y0)/t+g*t/2,life:4,r:.18,len:.4,enemy:1,grav:g,col:[1,.16,.55]});snd.sfx('eshot')}if(b.k>=5)end(1.4)}
  if(!P.dead&&Math.abs(P.x-b.x)<1.5&&P.y<b.y+.7&&P.y+(P.prone?.5:1.6)>b.y-1.15)hurtPlayer()}
function queenHit(s){const b=boss,U=bossG.userData;if(b.phase!=='fight')return false;const left=b.eyes.some(h=>h>0);
  for(let i=0;i<3;i++){if(i<2?b.eyes[i]<=0:left)continue;const[x,y]=onPlane(i<2?U.eyes[i][0]:U.core);if(Math.hypot(s.x-x,s.y-y)>(i<2?.6:.95)+s.r)continue;if(s.pierce){s.hit??=new Set;if(s.hit.has(i))continue;s.hit.add(i)}b.hitT=.05;fx.spark(s.x,s.y,2,[2.4,.4,1.4],6,.25);snd.sfx('hit');
    if(i<2){b.eyes[i]-=s.dmg;if(b.eyes[i]<=0){U.eyes[i][0].visible=U.eyes[i][1].visible=false;fx.boom(x,y,1.8);snd.sfx('boom');snd.sfx('roar');shake=.5;stop=.08;stats.score+=900;if(b.eyes.every(h=>h<=0))tip('Her shell is cracked. Hit the glowing belly!')}}
    else{b.core-=s.dmg;if(b.core<=0){b.phase='dying';b.die=2.6;b.next=0;b.vy=0;stats.score+=7000;shots=shots.filter(q=>!q.enemy);ents.forEach(e=>damage(e,99));snd.sfx('roar');snd.boss.on=false}}hud();return!s.pierce}return false}

// ---- the Hunters: two beasts that take turns, until one is left in the dark ----
function startHunters(){const o=arena;bossG=bossModel.hunters??=(()=>{const g=new THREE.Group();g.add(makeHunter('#35e0ff','#4f7488'),makeHunter('#ff8a2a','#8a5a3c'));scene.add(g);return g})();bossG.visible=true;bossG.children.forEach(c=>{c.visible=true;c.userData.hide(false)});
  boss={t:0,hitT:0,cd:1,eyes:[185,185],core:0,max:370,phase:'rise',turnOf:0,h:[-1,1].map((s,i)=>({x:s<0?o.min+3:o.max-1.5,y:o.oy+10+i*3,vx:0,vy:0,face:-s,turn:-s,air:true,act:null,at:0,k:0,cd:1.4+i*1.5,hitT:0,n:i,w:false}))};bossLamp=1;snd.sfx('roar');snd.boss.on=true;shake=.6;$('bossbar').hidden=false;hud();tip('They take turns. Watch the one that crouches')}
function huntStep(dt){const b=boss,lo=arena.min+.9,hi=arena.max-.7,oy=arena.oy,alone=b.eyes.filter(h=>h>0).length<2;b.t+=dt;if(b.phase==='rise'&&b.t>1.6)b.phase='fight';
  if(b.phase==='dying'){b.die-=dt;shake=Math.max(shake,.2);const h=b.h[b.last];if((b.next-=dt)<0){b.next=.14;fx.boom(h.x+(Math.random()-.5)*3,h.y+.4+Math.random()*1.6,1+Math.random());snd.sfx('boom')}if(b.die<=0){fx.boom(h.x,h.y+1,3.4);bossDown()}return}
  b.h.forEach((h,i)=>{const g=bossG.children[i],U=g.userData;if(b.eyes[i]<=0){return}h.at+=dt;h.hitT-=dt;const dx=P.x-h.x,ad=Math.abs(dx);let run=0;
    if(h.air){h.vy-=30*dt;h.x+=h.vx*dt;h.y+=h.vy*dt;if(h.act==='wall'&&(h.x<=lo||h.x>=hi)&&h.y>oy+1.6){h.air=false;h.cling=true;h.at=0;h.k=0;h.x=clamp(h.x,lo,hi);h.face=h.x<arena.cam?1:-1}else if(h.y<=oy&&h.vy<0){h.y=oy;h.air=false;h.vx=0;fx.dust(h.x,oy,8);if(h.act==='pounce'){shake=Math.max(shake,.25);snd.sfx('hit')}h.act=null;h.cd=alone?.7:1.5;if(!alone)b.turnOf=1-i}}
    else if(h.cling){h.vy=0;if(h.at>.45+h.k*.5){h.k++;const x=h.x+h.face*1.6,y=h.y+1.6,a=aimAt(x,y);for(const q of[-.2,0,.2])enemyShot(x,y,a+q,7,.12);snd.sfx('eshot')}if(h.k>=(alone?3:2)&&h.at>.45+h.k*.5){h.cling=false;h.air=true;const t=.7;h.vy=(oy-h.y)/t+15*t;h.vx=clamp((clamp(P.x,lo,hi)-h.x)/t,-13,13);h.act='pounce'}}
    else if(b.phase==='fight'){if(!h.act){h.face=Math.sign(dx)||1;h.cd-=dt;const mine=alone||b.turnOf===i;
        if(!mine){const tx=P.x>arena.cam?lo+1.5:hi-1.5;if(Math.abs(tx-h.x)>.5){run=Math.sign(tx-h.x)*5;h.face=Math.sign(run)}if(h.cd<=0){h.cd=2.4;const x=h.x+h.face*1.6;if(!P.dead){enemyShot(x,h.y+1.6,aimAt(x,h.y+1.6),6.4);snd.sfx('eshot')}}}
        else{if(ad<4)run=-h.face*2.5;if(h.cd<=0&&!P.dead){h.act=['pounce','dash','wall'][h.n++%3];h.at=0;h.k=0;snd.sfx(h.act==='dash'?'charge':'dodge')}}}
      else if(h.at>(alone?.45:.6)){if(h.act==='pounce'){const t=.74;h.air=true;h.vy=15*t;h.vx=clamp((clamp(P.x+P.vx*.15,lo,hi)-h.x)/t,-13,13)}
        else if(h.act==='wall'){const to=h.x<arena.cam?lo-.2:hi+.2,t=Math.max(.35,Math.abs(to-h.x)/11);h.air=true;h.vx=(to-h.x)/t;h.vy=3.6/t+15*t;h.at=-9}
        else{if(!h.k){h.k=1;h.dir=h.face;snd.sfx('roar')}run=h.dir*(alone?14:12);if(h.x+run*dt<lo||h.x+run*dt>hi){run=0;h.act=null;h.cd=alone?.7:1.5;if(!alone)b.turnOf=1-i}}}
      h.x=clamp(h.x+run*dt,lo,hi)}
    if(h.face)h.turn+=(h.face-h.turn)*Math.min(1,dt*12);const crouch=!h.air&&!h.cling&&h.act&&h.at<(alone?.45:.6);U.anim(dt,run,h.air||h.cling,crouch);
    const hid=alone&&!bossLamp&&!inBeam(h.x,h.y+1.2)&&h.hitT<-.35&&!(h.act&&h.act!=='wall');if(hid!==h.hid){h.hid=hid;U.hide(hid);if(!hid)fx.spark(h.x,h.y+1.2,8,[1.5,.7,.3],4,.4)}
    g.position.set(h.x+(h.hitT>0?.04:0),h.y,.1);g.rotation.set(0,(1-h.turn)*PI/2,h.cling?h.face*0+.9:h.air?clamp(h.vy*.04,-.5,.6):0);const e={g,white:h.w};setFlash(e,h.hitT>0);h.w=e.white;
    if(!P.dead&&ad<1.05&&h.y+.15<P.y+(P.prone?.5:1.6)&&h.y+1.45>P.y+.1)hurtPlayer()})}
function huntHit(s){const b=boss;if(b.phase!=='fight')return false;for(let i=0;i<2;i++){const h=b.h[i];if(b.eyes[i]<=0||Math.abs(s.x-h.x)>1.2+s.r||s.y<h.y+.1||s.y>h.y+2.1)continue;if(s.pierce){s.hit??=new Set;if(s.hit.has(i))continue;s.hit.add(i)}b.eyes[i]-=s.dmg;h.hitT=.04;fx.spark(s.x,s.y,2,[2.4,.4,1.4],6,.25);snd.sfx('hit');
    if(b.eyes[i]<=0){b.eyes[i]=0;const g=bossG.children[i];setFlash({g,white:h.w},false);h.w=false;fx.boom(h.x,h.y+1,2.6);snd.sfx('boom');snd.sfx('roar');shake=.7;stop=.09;stats.score+=3000;if(b.eyes.some(q=>q>0)){g.visible=false;bossLamp=0;snd.sfx('crack');tip('The lights are out. Find the other one!');const o=b.h[1-i];o.cd=1.4;b.turnOf=1-i}else{b.phase='dying';b.last=i;b.die=2;b.next=0;bossLamp=1;stats.score+=5000;shots=shots.filter(q=>!q.enemy);ents.forEach(e=>damage(e,99));snd.boss.on=false}}hud();return!s.pierce}return false}

// ---- the Root: the machine's heart. It turns the whole room over ----
function startCore(){bossG=bossModel.core??=(()=>{const g=makeCore();scene.add(g);return g})();bossG.visible=true;bossG.position.set(arena.ox,arena.oy+3.5,-.2);const U=bossG.userData;U.eyes.forEach(e=>e[2].visible=true);U.lids.visible=true;U.lids.scale.setScalar(1);bossG.scale.setScalar(1);boss={t:0,hitT:0,cd:1.2,n:0,grav:1,act:null,at:0,k:0,eyes:[100,100,100],core:380,max:680,phase:'rise',ph:0};snd.sfx('roar');snd.boss.on=true;shake=.7;$('bossbar').hidden=false;hud();tip('Break the three eyes. Watch the room, not the floor!')}
function coreStep(dt){const b=boss,U=bossG.userData,ox=arena.ox,oy=arena.oy,cy=oy+3.5,left=b.eyes.filter(h=>h>0).length,quick=1+(3-left)*.13;b.t+=dt;b.hitT-=dt;beams=[];
  U.shell.rotation.z+=dt*(left?.35:-.9);b.ph+=dt*(.55+.12*(3-left));U.eyes.forEach((e,i)=>{const a=b.ph+i*2.094;e[2].position.set(Math.cos(a)*4.4,Math.sin(a)*1.25,.35)});bossG.position.x=ox+(b.hitT>0?.05:0);const beat=1+.07*Math.sin(b.t*(left?5:10));U.core.scale.setScalar(beat);U.coreGlow.material.opacity=left?.2:.6;U.lids.rotation.z-=dt*.4;U.lids.visible=!!left;
  if(b.phase==='rise'){bossG.scale.setScalar(Math.min(1,.2+b.t*.45));if(b.t>1.9){bossG.scale.setScalar(1);b.phase='fight'}return}
  if(b.phase==='dying'){b.die-=dt;shake=Math.max(shake,.18+(4-b.die)*.08);bossG.scale.setScalar(1+.05*Math.sin(b.t*40)*(4-b.die)*.4);if((b.next-=dt)<0){b.next=.05+b.die*.04;const a=Math.random()*6.3,q=Math.random()*(b.die<1.5?8:3);fx.boom(ox+Math.cos(a)*q,cy+Math.sin(a)*Math.min(q,3.3),1+Math.random()*1.7);snd.sfx('boom')}if(b.die<=0){for(let i=-3;i<4;i++)fx.boom(ox+i*2.2,cy+Math.sin(i*2)*1.5,4);fx.light(ox,cy,260,'#ffe0b0');shake=1.3;b.grav=1;bossDown()}return}
  if(!b.act){b.cd-=dt;if(b.cd<=0&&!P.dead){const list=left?['eyes','columns','shift','ring','eyes','shift','columns']:['spiral','shift','columns','ring','shift','spiral','columns','shift'];b.act=list[b.n++%list.length];b.at=0;b.k=0;if(b.act==='shift')snd.sfx('alarm')}}
  b.at+=dt;const end=c=>{b.act=null;b.cd=c/quick},ring=(n,o,sp)=>{for(let i=0;i<n;i++){const a=i/n*2*PI+o;enemyShot(ox+Math.cos(a)*1.9,cy+Math.sin(a)*1.9,a,sp,.12)}snd.sfx('eshot')};
  if(b.act==='shift'){if(b.at>1.1&&!b.k){b.k=1;b.from=b.grav;b.grav*=-1;shake=Math.max(shake,.4)}
    if(b.k){const y=b.from>0?oy+.35:oy+6.65,q=b.at-1.1;if(q>.7&&q<1.9){const on=q>1.25;beams=[{y,x0:arena.min-3,x1:arena.max+3,on,w:.14}];if(on){if(b.k<2){b.k=2;snd.sfx('beam')}if(!P.dead&&(b.from>0?P.y<oy+.5:P.y+BODY>oy+6.5))hurtPlayer()}}if(q>=1.9)end(.7)}}
  else if(b.act==='columns'){const n=left?3:4,T=1.05/quick,q=b.at%T,i=Math.floor(b.at/T);if(i>=n)end(.8);else{if(b.k<=i){b.k=i+1;b.bx=clamp(P.x+P.vx*.25,arena.min,arena.max);b.snd=0}const on=q>T*.68;beams=[{x:b.bx,y0:oy+7,y1:oy,on,w:.2}];if(on){if(!b.snd){b.snd=1;snd.sfx('laser')}if(!P.dead&&Math.abs(P.x-b.bx)<.36)hurtPlayer()}}}
  else if(b.act==='ring'){if(b.at>.4+b.k*.75){ring(left?12:14,b.k*.24+b.t,5.4);b.k++}if(b.k>=3)end(1.2)}
  else if(b.act==='spiral'){if(b.at>.4+b.k*.085){const a=b.k*.29;for(const o of[0,PI])enemyShot(ox+Math.cos(a+o)*1.7,cy+Math.sin(a+o)*1.7,a+o,5.2,.12);if(b.k%3===0)snd.sfx('eshot');b.k++}if(b.k>=34)end(1.2)}
  else if(b.act==='eyes'){if(b.at>.35+b.k*.3){const al=[0,1,2].filter(i=>b.eyes[i]>0),i=al[b.k%al.length],[x,y]=onPlane(U.eyes[i][0]),a=aimAt(x,y);for(const q of left===1?[-.2,0,.2]:[-.09,.09])enemyShot(x,y,a+q,6.8,.12);snd.sfx('eshot');b.k++}if(b.k>=6)end(1)}
  if(!P.dead){const py=clamp(cy,P.y,P.y+(P.prone?.5:1.6));if(Math.hypot(P.x-ox,py-cy)<1.75)hurtPlayer()}}
function coreHit(s){const b=boss,U=bossG.userData;if(b.phase!=='fight')return false;const left=b.eyes.some(h=>h>0);
  for(let i=0;i<3;i++)if(b.eyes[i]>0){const[x,y]=onPlane(U.eyes[i][0]);if(Math.hypot(s.x-x,s.y-y)>.56+s.r)continue;if(s.pierce){s.hit??=new Set;if(s.hit.has(i))continue;s.hit.add(i)}b.eyes[i]-=s.dmg;b.hitT=.04;fx.spark(s.x,s.y,2,[2.4,.4,1.4],6,.25);snd.sfx('hit');if(b.eyes[i]<=0){U.eyes[i][2].visible=false;fx.boom(x,y,2);snd.sfx('boom');snd.sfx('roar');shake=.6;stop=.08;stats.score+=1200;if(b.eyes.every(h=>h<=0))tip('The heart is open. Finish it!')}hud();return!s.pierce}
  const d=Math.hypot(s.x-arena.ox,s.y-arena.oy-3.5);if(left){if(d<1.9&&!s.pierce){fx.spark(s.x,s.y,2,[.5,1.3,2.2],5,.2);return true}return false}
  if(d<1.25+s.r){if(s.pierce){s.hit??=new Set;if(s.hit.has('c'))return false;s.hit.add('c')}b.core-=s.dmg;b.hitT=.04;fx.spark(s.x,s.y,3,[3,1.2,.5],7,.3);snd.sfx('hit');if(b.core<=0){b.phase='dying';b.die=4;b.next=0;b.act=null;stats.score+=15000;shots=shots.filter(q=>!q.enemy);ents.forEach(e=>damage(e,99));snd.sfx('roar');snd.boss.on=false}hud();return!s.pierce}return false}

// ---- one simulation step ----
function step(dt,I){time+=dt;if(!winT)play+=dt;movePlatforms(dt);player(dt,I);lavaStep(dt);jetStep();sweepStep(dt);forestStep(dt);rootStep(dt);chaseStep(dt);
  const edge=camX+vw/vh*4.85+1.2;SPAWNS.forEach(([t,x,y,fl],i)=>{if(!spawned[i]&&x<edge&&Math.abs(y-camY)<(t==='ember'?20:8.5)){spawned[i]=true;addEnemy(t,x,y,fl?{flip:1}:{})}});
  if(!boss&&ARENAS[done]&&P.x>ARENAS[done].at&&!P.dead&&P.ground){startBoss();boss.eyes=boss.eyes.map(h=>h*D.boss);boss.core*=D.boss;boss.max*=D.boss}
  if(boss&&boss.phase==='fight'&&boss.cd>.5)boss.cd-=dt*(D.rate-1);
  for(const e of ents){if(!e.gone)enemy(e,dt);if(e.x<camX-16||Math.abs(e.y-camY)>22)e.gone=true}
  if(boss&&boss.phase!=='dead')({gate:bossStep,carrier:carrierStep,warden:wardenStep,engine:engineStep,queen:queenStep,hunters:huntStep,core:coreStep})[arena.kind](dt);
  for(const b of barrels){if(b.fuse>0&&(b.fuse-=dt)<=0)blast(b)}
  for(const s of shots){s.t+=dt;if(s.home&&s.t>.05)steer(s,dt);
    if(s.grav){s.vy-=s.grav*dt;if(s.vy<0&&floorAt(s.x,s.y+.05,s.y+s.vy*dt,.05)!==null){s.dead=true;fx.boom(s.x,s.y+.2,.75);snd.sfx('boom');if(!P.dead&&Math.hypot(P.x-s.x,P.y+.4-s.y)<1.05)hurtPlayer();continue}}
    s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.t>s.life){s.dead=true;continue}
    if(s.enemy){if(thorns.length&&thornHit(s)){s.dead=true;continue}if(!P.dead&&Math.abs(s.x-P.x)<.17+s.r*.6&&s.y>P.y+.08&&s.y<P.y+(P.prone?.48:1.62)&&P.dodge<0&&P.inv<=0){s.dead=true;hurtPlayer()}continue}
    for(const e of ents)if(!e.gone&&e.sh>0&&!s.pierce&&s.vx*e.face<0&&Math.abs(s.vy)<Math.abs(s.vx)*1.6&&Math.abs(s.x-e.x-e.face*.85)<.3+s.r&&s.y>e.y&&s.y<e.y+1.75){s.dead=true;e.sh-=s.dmg;fx.spark(s.x,s.y,3,[.5,1.3,2.2],6,.2);snd.sfx('hit');if(e.sh<=0){e.g.userData.shield.visible=false;fx.boom(e.x+e.face*.8,e.y+.9,.8);snd.sfx('crack');e.cd=1.4}break}
    if(!s.dead&&!s.pierce)for(const e of ents)if(!e.gone&&e.type==='orb'&&Math.abs(Math.hypot(s.x-e.x,s.y-e.y-.5)-.82)<.22+s.r&&Math.abs(PIf(Math.atan2(s.y-e.y-.5,s.x-e.x)-e.ang))<1.05){s.dead=true;fx.spark(s.x,s.y,3,[.5,1.3,2.2],6,.2);snd.sfx('hit');break}
    if(!s.dead)for(const e of ents)if(!e.gone&&Math.abs(s.x-e.x)<e.hw+s.r&&s.y>e.y-(e.type==='drone'?.4:.05)-s.r&&s.y<e.y+e.h+s.r){if(s.pierce){s.hit??=new Set;if(s.hit.has(e))continue;s.hit.add(e)}else s.dead=true;damage(e,s.dmg,s);if(s.dead)break}
    if(!s.dead)for(const b of barrels)if(!b.gone&&Math.abs(s.x-b.x)<.36+s.r&&s.y>b.y&&s.y<b.y+.95){if(!s.pierce)s.dead=true;b.hp-=s.dmg;if(b.hp<=0)blast(b);break}
    if(!s.dead&&thorns.length&&thornHit(s))s.dead=true;if(!s.dead&&L.lamps&&lampHit(s))s.dead=!s.pierce;
    if(!s.dead&&boss&&({gate:bossHit,carrier:carrierHit,warden:wardenHit,engine:engineHit,queen:queenHit,hunters:huntHit,core:coreHit})[arena.kind](s))s.dead=true}
  shots=shots.filter(s=>!s.dead);for(const e of ents)if(e.gone)drop(e);ents=ents.filter(e=>!e.gone);
  if(tipT>0&&(tipT-=dt)<=0)$('tip').hidden=true;
  if(winT){winT+=dt;if(winT>2.2&&mode==='play'){mode='win';const m=Math.floor(play/60),s=Math.floor(play%60);$('wintxt').textContent=(LEVELS[level+1]?'':'The jungle lets go of the city. You finished Verdant Breach! ')+`${D.name}. Time ${m}:${String(s).padStart(2,'0')}, score ${stats.score}, lives lost ${stats.deaths}.`;$('winhd').textContent=L.cleared;const more=LEVELS[level+1];$('next').textContent=more?`Go on to ${more.name}`:'Back to character select';show()}}
  for(const k in press)press[k]=false}

let zoom=21;
function camera(dt){const lead=boss?0:mouse.on?clamp(P.vx*.2+(mouse.x-P.x)*.16,-2.8,2.8):clamp(P.vx*.22+P.face*1.3,-2.6,2.6),half=vw/vh*4.85;const S=!boss&&climbZone(),climb=!!S,bs=L.base(P.x,P.y);let tx=boss?arena.cam:climb?S.cam:clamp(P.x+lead,-8+half-1,ARENAS[done]?ARENAS[done].cam:END);const f=1-Math.exp(-dt*(boss?2.5:4.2));camX+=(tx-camX)*f;const ty=boss?(arena.oy||0)+arena.cy:climb?Math.max((S.y0||0)+2.4,P.y+(S.down?-.4:1.5)):bs+2.1+(L.hall?.8+clamp(P.y-bs,-1,6)*.16:clamp(P.y-bs,-1.6,4)*.32);camY+=(ty-camY)*(1-Math.exp(-dt*4));shake*=Math.exp(-dt*7);const s=shake*.55;
  zoom+=((boss?arena.far:21)-zoom)*(1-Math.exp(-dt*1.8));const far=zoom*(vw/vh<1.5?Math.min(1.55,1.6/(vw/vh)):1);cam.position.set(camX+Math.sin(time*71)*s,camY+.45+Math.cos(time*83)*s,far);cam.lookAt(camX+Math.sin(time*71)*s*.6,camY-.25,0);lights.follow(camX,camY-.9);if(stage.lava)stage.lava.userData.y=lava.y;stage.follow(camX,camY,time,lava.hot)}

// ---- hud ----
function hud(){$('hearts').innerHTML=Array.from({length:T.hearts},(_,i)=>`<i class="${i<P.hp?'':'e'}"></i>`).join('');$('lives').textContent='×'+Math.max(0,P.lives);[0,1].forEach(i=>{const n=$('w'+i),k=P.slots[i];n.textContent=k?WEAPONS[k].name:'Empty';n.className=P.fuse>0?'on':i===P.cur?'on':k?'':'none'});$('score').textContent=stats.score;if(boss){const v=boss.eyes.reduce((a,h)=>a+Math.max(0,h),0)+Math.max(0,boss.core);$('bossfill').style.width=v/boss.max*100+'%'}}
let rt=0;function render(){rootRender();chaseRender();darkRender(Math.min(.05,Math.abs(time-rt)));rt=time;fx.draw(shots,{x:camX,y:camY},time,L.sweeps?beams.concat(warnLines()):beams,L.jets.filter(j=>Math.abs(j[0]-camX)<12&&Math.abs(j[1]-camY)<12).map(j=>[j[0],j[1],j[2],jetOn(j),L.zap]));const I=P.inv>0&&!P.dead&&Math.floor(time*14)%2;heroes.forEach(q=>q.g.visible=q.scarf.visible=mode==='select'||q===hero&&!P.dead&&!(I&&P.dodge<0));for(const p of picks)if(!p.gone){p.g.position.set(p.x,p.y+Math.sin(time*2.4+p.x)*.1,.5)}grade.uniforms.hurt.value=hurtFx;const c=$('charge');c.style.width=P.charge*100+'%';c.className=P.fuse>0?'live':P.charge>=1&&P.slots[1]?'full':'';comp.render()}
function animate(dt){camera(dt);fx.update(dt);hurtFx*=Math.exp(-dt*4);if(!P.dead)hero.pose(P,dt,time)}
// ---- main loop: fixed 120 steps a second, drawn as fast as the screen allows ----
let last=0,acc=0,slow=0,frames=0,fsum=0;const DT=1/120;
function loop(t){requestAnimationFrame(loop);const raw=(t-last)/1000||0;last=t;const dt=Math.min(raw,.05);const p=pad();if(document.hidden)return;
  if(mode==='play'){const I={};for(const k of['l','r','u','d','jump','fire','lock'])I[k]=key[k]||p?.[k];if(stop>0)stop-=dt;else{acc+=dt;cursor();while(acc>=DT){step(DT,I);acc-=DT}}animate(stop>0?0.0001:dt)}
  else if(mode==='select'){time+=dt;fx.update(dt);selectView(dt)}
  else if(mode!=='pause'){time+=dt;if(mode==='title'){camX=4.4+Math.sin(time*.12)*1.2;camY=2.4;shake=0;fx.update(dt);hero.pose(P,dt,time);const s=0;cam.position.set(camX,camY+.45,21*Math.max(1,1.35/(vw/vh)));cam.lookAt(camX,camY-.25,0);lights.follow(camX,1.5);stage.follow(camX,camY,time)}else animate(dt)}
  render();
  // lower the resolution if this machine can't keep up
  if(raw<1){fsum+=raw;if(++frames===30){const f=fsum/30;frames=fsum=0;slow=f>1/48?slow+1:0;if(slow>=2&&scale>.45){scale*=.78;slow=0;resize()}}}}
let d0=0;try{d0=+localStorage.getItem('vb-difficulty')||0}catch{}setDiff(d0);$('diff').onclick=()=>{setDiff((MODES.indexOf(D)+1)%MODES.length);snd.sfx('pick');$('diff').blur()};
resize();choose(pick);reset();P.x=1.2;hero.pose(P,.016,0);show();
window.G={chase,gravAt,warnF,get lampOn(){return lampOn},inBeam,get thorns(){return thorns},climbZone,setDiff,get D(){return D},get sweeps(){return sweeps},loadLevel,go,onward,lava,get L(){return L},get level(){return level},jetOn,parts,set done(v){done=v},get done(){return done},get arena(){return arena},get moving(){return moving},get beams(){return beams},choose,toSelect,selectView,heroes,cam,fx,mouse,cursor,P,T,step,animate,render,begin,press,key,get ents(){return ents},get boss(){return boss},get shots(){return shots},get mode(){return mode},get stats(){return stats},get camX(){return camX},ren,warp(x,y){P.x=x;P.y=y;camX=x},scale:()=>scale};
$('load').remove();if(!window.HOLD)requestAnimationFrame(loop);
