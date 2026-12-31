// Turns the concept-art models into moving game characters.
import {THREE,V,mat,mesh,box,ball,limb,cyl,tube,opt,rr,glow} from './kit.js';
import {HEROES,HM,rifle,husk,crawler,drone,boss} from './actors.js';

// Merge every mesh in a group into one mesh per material. Sprites and "keep" objects survive as they are.
export function bake(src,{shadow=true}={}){
  src.updateMatrixWorld(true);const by=new Map(),kept=[],inv=src.matrixWorld.clone().invert(),m=new THREE.Matrix4(),im=new THREE.Matrix4(),nm=new THREE.Matrix3(),v=V(0,0),out=new THREE.Group();
  src.traverse(o=>{
    if(o.userData.keep||o.isSprite){kept.push(o);return}
    if(!o.isMesh)return;
    if(o.isInstancedMesh&&o.count>60||o.material.isShaderMaterial){kept.push(o);return}
    const g=o.geometry,P=g.attributes.position,N=g.attributes.normal,ix=g.index;
    let b=by.get(o.material);if(!b)by.set(o.material,b={p:[],n:[],i:[]});
    for(let k=0;k<(o.isInstancedMesh?o.count:1);k++){
      m.multiplyMatrices(inv,o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(k,im);m.multiply(im)}
      nm.getNormalMatrix(m);const base=b.p.length/3,flip=m.determinant()<0;
      for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);b.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();b.n.push(v.x,v.y,v.z)}
      const n=ix?ix.count:P.count;for(let i=0;i<n;i+=3){const a=ix?ix.getX(i):i,c=ix?ix.getX(i+1):i+1,d=ix?ix.getX(i+2):i+2;flip?b.i.push(base+a,base+d,base+c):b.i.push(base+a,base+c,base+d)}
    }});
  for(const[mt,b]of by){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setIndex(b.i);const o=new THREE.Mesh(g,mt);o.castShadow=shadow&&!mt.isMeshBasicMaterial;o.receiveShadow=true;out.add(o)}
  for(const o of kept){const w=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld);o.removeFromParent();w.decompose(o.position,o.quaternion,o.scale);out.add(o)}
  return out}
const tpl={};
// build once, then hand out copies that share the same geometry
function part(name,build){if(!tpl[name]){opt.local=true;const g=new THREE.Group();build(g);tpl[name]=bake(g);opt.local=false}return tpl[name].clone()}

const seg=(o,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,L=Math.hypot(dx,dy,dz)||1;o.position.copy(a);o.rotation.set(Math.asin(dz/L),0,Math.atan2(dy,dx)-Math.PI/2,'ZXY')};
const K=V(0,0),E=V(0,0);
function ik(a,t,l1,l2,bend){const dx=t.x-a.x,dy=t.y-a.y,D=Math.hypot(dx,dy)||.001,d=Math.min(D,l1+l2-.002),ux=dx/D,uy=dy/D,q=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-q*q))*bend;K.set(a.x+ux*q-uy*h,a.y+uy*q+ux*h,(a.z+t.z)/2);E.set(a.x+ux*d,a.y+uy*d,t.z)}
const TH=.47,SH=.46;
class Legs{constructor(P,n,thigh,shin,foot,k=1){this.l=[1,-1].map(s=>{const o={z:.13*s*k,t:part(n+'T',thigh),s:part(n+'S',shin),f:part(n+'F',foot)};for(const q of[o.t,o.s,o.f])q.scale.set(q===o.f?1:k,1,k);P.add(o.t,o.s,o.f);return o})}
  set(hip,feet){this.l.forEach((o,i)=>{const f=feet[i],a=V(hip.x,hip.y-.03,o.z),t=V(f[0],f[1],o.z);ik(a,t,TH,SH,1);seg(o.t,a,K);seg(o.s,K,E);o.f.position.copy(E);o.f.rotation.z=f[2]||0})}}
// feet for a run cycle, phase p; returns [front, back] as [x, y, tilt]
export function runFeet(p,A=.5,lift=.34){return[0,Math.PI].map(o=>{const q=p+o,s=Math.sin(q);return[-Math.cos(q)*A+.02,.1+Math.max(0,s)*lift,s>0?-.9*Math.max(0,Math.cos(q))+.15*Math.max(0,-Math.cos(q)):-.0]})}

export class Hero{
  constructor(scene,who='vega'){const c=HEROES[who],k=c.bulk,fem=who==='juno';this.who=who;this.k=k;this.g=new THREE.Group();scene.add(this.g);const tl=.56,
    S=o=>mat(c.suit,{rough:.8,grime:.45,scale:3,rim:1}),A=o=>mat(c.armor,{rough:.36,metal:.35,grime:.55,scale:3,rim:1}),D=o=>mat(c.dark,{rough:.6,metal:.2,grime:.4,scale:3,rim:1}),Sk=o=>mat(c.skin,{rough:.55,grime:.15,rim:.8}),H=o=>mat(c.hair,{rough:.7,rim:1}),L=o=>mat('#000',{glow:c.lite,gi:4});
    this.legs=new Legs(this.g,who,g=>{limb(g,S(),V(0,0),V(0,TH),.125,.085,.14);box(g,D(),.13,.19,.06,V(0,TH*.5,.1),0,.02);box(g,L(),.05,.02,.065,V(0,TH*.42,.102),0,.005)},
      g=>{limb(g,S(),V(0,0),V(0,SH),.082,.055,.35);limb(g,D(),V(0,SH*.45),V(0,SH),.088,.072,.05);box(g,A(),.07,.24,.13,V(-.065,SH*.52),0,.03);ball(g,A(),.082,V(-.035,0),.8,1.05,1)},
      g=>{box(g,D(),.29,.1,.125,V(.06,-.035),0,.045);box(g,A(),.1,.075,.13,V(.165,-.03),0,.035);box(g,mat('#0b0d10'),.3,.035,.13,V(.06,-.085),0,.012)},k);
    this.tor=part(who+'Tor',g=>{box(g,D(),.25,.17,.34,V(0,0),0,.06);box(g,mat('#5a4632',{rough:.8}),.28,.06,.36,V(0,.075),0,.02);for(const z of[-.1,.05,.17])box(g,D(),.07,.1,.09,V(.14,.05,z),0,.015);
      if(fem){ball(g,S(),.15,V(-.01,-.01),1,.8,1.22);limb(g,S(),V(0,.08),V(.01,tl*.7),.115,.15,-.12).scale.z*=1.2;box(g,A(),.25,.2,.38,V(.03,tl*.76),-.08,.085);box(g,A(),.2,.09,.3,V(.03,tl*.55),0,.04)}else{limb(g,S(),V(0,.1),V(.01,tl*.72),.14,.165,.05).scale.z*=1.25;box(g,A(),.27,.27,.42,V(.03,tl*.7),-.06,.085)}
      box(g,D(),.29,.05,.3,V(.035,tl*.52),0,.02);box(g,L(),.02,.075,.075,V(.168,tl*.74,.09),0,.01);
      box(g,D(),.15,.34,.3,V(-.2,tl*.66),.05,.04);for(const z of[.08,-.08])cyl(g,A(),V(-.25,tl*.48,z),V(-.25,tl*.88,z),.05);box(g,L(),.02,.12,.02,V(-.3,tl*.68,.08),0,.005);
      cyl(g,Sk(),V(-.01,tl-.06),V(.06,tl+.2),.062,.058);const t=mesh(new THREE.TorusGeometry(.095,.05,10,18),mat(c.scarf,{rough:.8,grime:.25,glow:c.scarf,gi:.25,rim:.7}),V(0,tl+.015),g);t.rotation.x=Math.PI/2;
      for(const s of[1,-1]){ball(g,A(),.105,V(0,tl-.07,.255*s),1.05,.95,.95)}});
    this.tor.scale.set(k,1,k);
    this.head=part(who+'Head',h=>{
      if(who==='rook'){ball(h,A(),.135,V(-.005,.03),1.05,1.05,.95);box(h,D(),.13,.1,.18,V(.075,-.055),0,.04);box(h,L(),.03,.035,.19,V(.133,.025),0,.012);box(h,D(),.24,.05,.05,V(-.03,.155),-.08,.02);box(h,A(),.12,.06,.2,V(.07,.085),-.15,.025);ball(h,D(),.055,V(-.03,0,.115),1,1,.4);return}
      if(fem){ball(h,Sk(),.1,V(.005,.015),1,1.16,.84);box(h,Sk(),.085,.07,.095,V(.045,-.068),.16,.032);ball(h,Sk(),.016,V(.106,-.008),1.1,1,.8);ball(h,H(),.115,V(-.022,.045),1.02,1.06,.95);
        for(let i=0;i<7;i++)limb(h,H(),V(.05,.125,(i-3)*.024),V(.108-.006*Math.abs(i-3),.05-.012*(i%2),(i-3)*.031),.032,.007,.2);for(const z of[.082,-.082])limb(h,H(),V(.03,.07,z),V(.045,-.085,z*.95),.028,.006,.2);
        ball(h,H(),.05,V(-.13,.1));ball(h,D(),.034,V(-.105,.09),1,1.3,1.3);box(h,L(),.03,.026,.165,V(.102,.022),0,.011);box(h,D(),.09,.036,.19,V(.06,.022),0,.014);ball(h,D(),.03,V(-.005,.005,.088),1,1.2,.5);return}
      ball(h,Sk(),.105,V(0,.02),1,1.14,.86);box(h,Sk(),.1,.08,.12,V(.045,-.07),.12,.035);ball(h,Sk(),.02,V(.112,-.005),1.1,1,.8);ball(h,H(),.113,V(-.02,.052),1.04,1.02,.93);
      for(let i=0;i<17;i++){const a=i/16*2.3+.35,z=((i*7)%5-2)*.03;limb(h,H(),V(Math.cos(a)*.08-.02,.05+Math.sin(a)*.08,z),V(Math.cos(a)*.13-.075-.02*(i%3),.06+Math.sin(a)*.15,z*1.3),.035,.004,.1)}
      box(h,D(),.1,.055,.2,V(.065,.028),0,.02);box(h,L(),.03,.032,.17,V(.106,.028),0,.012);ball(h,D(),.032,V(-.01,.01,.088),1,1.2,.5)});
    this.gun=part(who+'Gun',g=>rifle(g,V(0,0),0,c,false,1.12));
    this.flash=part('flash',g=>{const f=new THREE.MeshBasicMaterial({color:new THREE.Color(4,2.4,.8)});for(const[a,l]of[[0,.6],[.5,.32],[-.5,.32],[1.1,.18],[-1.1,.18]])limb(g,f,V(0,0),V(Math.cos(a)*l,Math.sin(a)*l),.05,.003,.5)});
    this.flash.position.set(1.12,.04,0);this.gun.add(this.flash);
    this.arms=[1,-1].map(s=>{const o={s,u:part(who+(s>0?'UaR':'UaL'),g=>{limb(g,s>0?Sk():S(),V(0,0),V(0,.3),.072,.056,.2);ball(g,D(),.052,V(0,.3))}),f:part(who+'Fa',g=>{limb(g,S(),V(0,0),V(0,.29),.058,.042,.25);limb(g,A(),V(0,.07),V(0,.22),.066,.055,.05);ball(g,D(),.055,V(0,.29))})};o.u.scale.set(k,1,k);o.f.scale.set(k,1,k);this.g.add(o.u,o.f);return o});
    this.g.add(this.tor,this.head,this.gun);
    // scarf: a verlet rope drawn as a ribbon
    this.n=12;this.rope=Array.from({length:this.n},()=>({x:0,y:0,px:0,py:0}));const geo=new THREE.BufferGeometry(),ix=[];geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(this.n*6),3));geo.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(this.n*6),3));for(let i=0;i<this.n-1;i++){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}geo.setIndex(ix);
    opt.local=true;this.scarf=new THREE.Mesh(geo,fem?mat(c.hair,{rough:.55,dbl:1,grime:.3,glow:c.hair,gi:.25,rim:.9}):mat(c.scarf,{rough:.8,dbl:1,grime:.2,glow:c.scarf,gi:.3,rim:.5}));opt.local=false;this.scarf.frustumCulled=false;this.scarf.castShadow=true;scene.add(this.scarf);
    this.phase=0;this.aim=0;this.lean=0;this.crouch=0;this.kick=0;this.muzzle=V(0,0);this.reset=true}
  // s: x y face aim ground vx vy prone dodge(0..1 or -1) firing
  pose(s,dt,time){const g=this.g,up=s.grav<0?-1:1;this.up=(this.up??1)+(up-(this.up??1))*(1-Math.exp(-dt*16));if(this.reset)this.up=up;const sy=s.y+(up<0?1.7:0)+(this.up-up)*(up<0?-.85:.85)*-up;g.position.set(s.x,sy,.3);g.scale.x=s.face;g.scale.y=Math.abs(this.up)<.15?.15*up:this.up;const k=1-Math.exp(-dt*22),run=s.ground&&Math.abs(s.vx)>.5&&!s.prone;
    this.aim+=(s.aim*up-this.aim)*(1-Math.exp(-dt*38));this.crouch+=((s.prone?1:0)-this.crouch)*k;this.kick*=Math.exp(-dt*22);
    let hipY=.93,lean=0,feet;const dir=Math.sign(s.vx)*s.face||1;
    if(run){this.phase+=dt*Math.abs(s.vx)*2.75*dir;hipY=.88+.05*Math.abs(Math.cos(this.phase));lean=.2*dir;feet=runFeet(this.phase)}
    else if(!s.ground){const u=Math.max(-1,Math.min(1,s.vy*up/12));lean=.16;hipY=.95;feet=[[.36,.38+.18*u,-.35],[-.34+.1*u,.22-.1*u,-.7]]}
    else{hipY=.915+.008*Math.sin(time*3);lean=.03;feet=[[.2,.1,0],[-.3,.1,0]];this.phase=0}
    const c=this.crouch;if(c>.01){hipY+=(.2-hipY)*c;lean+=(1.42-lean)*c;const p=[[-.72,.14,-1.4],[-.9,.12,-1.4]];feet=feet.map((f,i)=>f.map((v,j)=>v+(p[i][j]-v)*c))}
    if(s.dodge>=0){hipY=.6;lean=.75;feet=[[.55,.12,.1],[-.35,.16,-.6]]}
    if(!this.feet)this.feet=feet.map(f=>[...f]);const fk=run?1-Math.exp(-dt*45):k;feet.forEach((f,i)=>f.forEach((v,j)=>this.feet[i][j]+=(v-this.feet[i][j])*fk));
    this.lean+=(lean-this.lean)*k;this.hy=(this.hy??hipY)+(hipY-(this.hy??hipY))*(1-Math.exp(-dt*30));
    const hip=V(-.02-.25*c,this.hy),L=this.lean;this.legs.set(hip,this.feet);this.tor.position.copy(hip);this.tor.rotation.z=-L;
    const T=(x,y,z=0)=>V(hip.x+x*Math.cos(L)+y*Math.sin(L),hip.y-x*Math.sin(L)+y*Math.cos(L),z),nk=T(0,.56);
    this.head.position.copy(T(.07,.77)).add(V(.05*c,.06*c));this.head.rotation.z=-L*.35*(1-c)+this.aim*.4;this.head.scale.setScalar(1.06);
    const a=this.aim,o=V(.25,-.25+.2*c).applyAxisAngle(V(0,0,1),a*.7),gp=nk.clone().add(o).add(V(-Math.cos(a)*this.kick,-Math.sin(a)*this.kick,.1));this.gun.position.copy(gp);this.gun.rotation.z=a;
    const d=V(Math.cos(a),Math.sin(a)),n=V(-d.y,d.x),hands=[gp.clone().addScaledVector(d,-.05).addScaledVector(n,-.09).add(V(0,0,.02)),gp.clone().addScaledVector(d,.36).addScaledVector(n,-.04).add(V(0,0,-.02))];
    this.arms.forEach((r,i)=>{const sh=T(0,.49,.24*r.s*this.k),h=hands[i];ik(sh,h,.3,.29,-1);K.z=.27*r.s;seg(r.u,sh,K);const kk=K.clone();seg(r.f,kk,V(E.x,E.y,h.z))});
    this.flash.visible=s.flash>0;if(s.flash>0){this.flash.rotation.x=Math.random()*6;this.flash.scale.setScalar(.7+Math.random()*.5)}
    this.muzzle.set(s.x+(gp.x+d.x*1.15-d.y*.04)*s.face,sy+(gp.y+d.y*1.15+d.x*.04)*up,.4);
    const hb=this.head,tail=this.who==='juno';this.rope0(s.x+(tail?hb.position.x-.15:nk.x-.07)*s.face,sy+(tail?hb.position.y+.1:nk.y)*this.up,dt,time,s.face)}
  rope0(x,y,dt,time,face){const tail=this.who==='juno',r=this.rope,L=tail?.066:.115;if(this.reset){r.forEach((p,i)=>{p.x=p.px=x-face*i*L;p.y=p.py=y});this.reset=false}
    dt=Math.min(dt,1/50);r.forEach((p,i)=>{if(!i)return;const vx=(p.x-p.px)*.955,vy=(p.y-p.py)*.955;p.px=p.x;p.py=p.y;p.x+=vx+(-face*5-1.5+Math.sin(time*7+i*.7)*2.5)*dt*dt*3;p.y+=vy+((tail?-16:-5)+Math.sin(time*9-i*.9)*9)*dt*dt*1.6});
    for(let q=0;q<5;q++){r[0].x=x;r[0].y=y;for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.001,m=(d-L)/d*(i==1?1:.5);b.x-=dx*m;b.y-=dy*m;if(i>1){a.x+=dx*m;a.y+=dy*m}}}
    const P=this.scarf.geometry.attributes.position,N=this.scarf.geometry.attributes.normal;r.forEach((p,i)=>{const a=r[Math.max(0,i-1)],b=r[Math.min(r.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,w=tail?.055*Math.sin(Math.PI*Math.min(1,.25+.75*i/(r.length-1)))+.008:.05+.05*i/r.length,z=.3+Math.sin(time*6-i*.8)*.05,t=Math.sin(time*6-i*.8)*.45;P.setXYZ(i*2,p.x-dy/d*w,p.y+dx/d*w,z+.05);P.setXYZ(i*2+1,p.x+dy/d*w,p.y-dx/d*w,z-.05);N.setXYZ(i*2,t,.3,.9);N.setXYZ(i*2+1,t,.3,.9)});P.needsUpdate=N.needsUpdate=true}
}
// ---- enemies ----
export function makeHusk(){const g=new THREE.Group();g.add(part('husk',p=>husk(p,V(0,0),{flip:false,noLegs:1})));const l=new Legs(g,'husk',p=>limb(p,HM.fl(),V(0,0),V(0,TH),.12,.07,.2),p=>{limb(p,HM.arm(),V(0,0),V(0,SH),.095,.06,.25);ball(p,HM.arm(),.09,V(0,0))},p=>box(p,mat('#15131b',{rough:.6,rim:.9}),.3,.1,.14,V(.06,-.04),0,.04));let ph=0;
  g.userData.anim=(dt,vx)=>{const m=Math.abs(vx)>.2;ph+=dt*Math.abs(vx)*3;l.set(V(0,.93),m?runFeet(ph,.36,.22):[[.24,.1,0],[-.28,.1,0]])};return g}
export function makeCrawler(){const g=new THREE.Group();const b=part('crawl',p=>{crawler(p,V(0,0),{noLegs:1}).scale.x=1});g.add(b);const legs=[];for(let i=0;i<3;i++)for(const s of[1,-1]){const x=.28-.3*i,l=part('cl'+i+s,p=>{const k=V(.16-.22*i,.36-.08*(i%2),.25*s),f=V(.42-.42*i,-.5,.37*s);limb(p,HM.fl(),V(0,0),k,.06,.045);limb(p,HM.arm(),k,f,.06,.008,.25)});l.position.set(x,.5,.25*s);g.add(l);legs.push([l,i*2.1+(s>0?0:3.14)])}let t=0;
  g.userData.anim=(dt,vx)=>{t+=dt*Math.abs(vx)*4;for(const[l,o]of legs)l.rotation.z=Math.sin(t+o)*.42;b.position.y=Math.abs(Math.sin(t))*.05};return g}
export function makeDrone(){const g=new THREE.Group();const b=part('drone',p=>{drone(p,V(0,0)).scale.x=-1});g.add(b);g.userData.anim=(dt,vx)=>{b.rotation.z+=(-vx*.05-b.rotation.z)*Math.min(1,dt*5)};return g}
export function makeTurret(){const g=new THREE.Group();g.add(part('tb',p=>{for(let i=0;i<8;i++){const a=i/8*6.28;tube(p,HM.fl(),[V(0,.2),V(Math.cos(a)*.35,.18,Math.sin(a)*.35),V(Math.cos(a)*.7,-.02,Math.sin(a)*.6)],.09,.02,16,8)}tube(p,HM.fl(),[V(0,0),V(-.08,.4),V(0,.85)],.18,.11,20,12)}));
  const h=part('th',p=>{ball(p,HM.arm(),.27,V(0,0));ball(p,HM.gl(3),.15,V(.2,0));cyl(p,mat('#15131b'),V(0,0),V(.62,0),.08,.07)}),pet=[];h.position.set(0,.98,0);for(let i=0;i<8;i++){const a=i/8*6.28,q=part('tp'+i%2,p=>limb(p,i%2?HM.arm():HM.fl(),V(0,.2),V(.34,.3),.09,.008,.5)),r=new THREE.Group();r.rotation.x=a;r.add(q);h.add(r);pet.push(q)}g.add(h);
  g.userData.anim=(dt,vx,e)=>{h.rotation.z=(e.ang??0)*(e.flip?-1:1);const o=e.open??0;for(const q of pet)q.rotation.z=-.55+.95*o};return g}
export function makeShield(){const g=makeHusk(),s=part('shield',p=>{const A=mat('#4d5668',{metal:.7,rough:.35,grime:.8,scale:3,rim:1});box(p,A,.1,1.5,.75,V(0,0),0,.05);box(p,HM.fl(),.08,1.2,.5,V(.06,0),0,.04);for(const y of[-.5,0,.5])box(p,A,.12,.12,.8,V(.05,y),0,.03);box(p,mat('#002',{glow:'#5fc8ff',gi:2.4}),.05,.7,.06,V(.12,0,.3),0,.02);for(const z of[-.3,.3])limb(p,HM.bone(),V(.05,.65,z),V(.2,1,z),.05,.005)});s.position.set(.92,.86,.1);g.add(s);g.userData.shield=s;return g}
export function makeGnat(){const g=new THREE.Group(),b=part('gnat',p=>{ball(p,HM.arm(),.17,V(0,0),1.3,.85,.9);ball(p,HM.gl(4),.1,V(.17,0),.8,1,1);limb(p,HM.bone(),V(-.1,0),V(-.42,.04),.06,.004);for(const s of[1,-1])limb(p,HM.fl(),V(.02,.08,.06*s),V(-.2,.34,.34*s),.05,.01,.4)});g.add(b);let t=Math.random()*9;g.userData.anim=(dt,vx,e)=>{t+=dt*34;b.rotation.x=Math.sin(t)*.35;b.rotation.z=(e.ang||0)};return g}
export function makeSpitter(){const g=new THREE.Group();g.add(part('sb',p=>{for(let i=0;i<9;i++){const a=i/9*6.28;tube(p,HM.fl(),[V(0,.15),V(Math.cos(a)*.4,.22,Math.sin(a)*.4),V(Math.cos(a)*.85,-.02,Math.sin(a)*.7)],.11,.02,16,8)}ball(p,HM.fl(),.42,V(0,.42),1.1,.95,1);for(let i=0;i<5;i++)ball(p,HM.gl(2.2),.07,V(Math.cos(i*1.3)*.36,.4+.12*Math.sin(i*2),.32))}));
  const h=part('sh',p=>{tube(p,HM.arm(),[V(0,0),V(.05,.25),V(.2,.55)],.3,.2,18,12);for(let i=0;i<7;i++){const a=i/7*6.28;limb(p,i%2?HM.bone():HM.fl(),V(.2+Math.cos(a)*.17,.52,Math.sin(a)*.17),V(.28+Math.cos(a)*.3,.8,Math.sin(a)*.3),.07,.008,.4)}ball(p,HM.gl(3),.15,V(.21,.56))});h.position.y=.6;g.add(h);
  g.userData.anim=(dt,vx,e)=>{const q=e.cd<.5?Math.max(0,e.cd)*.7+.6:1;h.scale.set(1.3-.3*q,q,1.3-.3*q);h.rotation.z=-.1};return g}
// Skyway's boss: a cargo airship that the jungle has taken over
export function makeCarrier(){opt.local=true;const g=new THREE.Group(),A=mat('#56607a',{metal:.55,rough:.42,grime:.9,scale:1.4,moss:'#3f2a66',panel:.9,rim:1}),A2=mat('#b0552b',{metal:.4,rough:.5,grime:.95,scale:1.6,moss:'#3f2a66',rim:1}),D=mat('#171a24',{rough:.5,metal:.4,rim:.8}),F=HM.fl(),L=mat('#201000',{glow:'#ffb35c',gi:2.2});
  box(g,A,6.6,1.25,2.2,V(0,.55),0,.35);box(g,A,4.6,.8,1.7,V(.2,1.35),0,.25);box(g,A2,2,.7,1.5,V(-1.7,1.3),.12,.2);box(g,D,3.4,.5,1.7,V(0,-.2),0,.16);box(g,A,1.8,.75,1.6,V(-3.7,.45),.1,.28);box(g,A2,.9,1.5,.25,V(3.1,1.75),-.25,.08);
  for(let i=0;i<7;i++)box(g,L,.3,.16,.06,V(-2.2+i*.62,.72,1.1),0,.03);for(let i=0;i<5;i++)box(g,i%2?A2:A,.75,.5,.2,V(-2.5+i*1.25,.25,1.12),rr(-.05,.05),.07);for(let i=0;i<9;i++)ball(g,D,.06,V(-2.8+i*.7,1.05,1.12));
  for(const s of[-1,1]){cyl(g,D,V(s*2.6,.3),V(s*4.6,.15),.2);const x=s*4.7;const t=mesh(new THREE.TorusGeometry(.98,.17,12,36),A,V(x,.1),g);t.rotation.x=Math.PI/2;box(g,D,.16,.2,1.9,V(x,.12),0,.05);cyl(g,A2,V(x,-.3),V(x,.45),.32,.26)}
  for(let i=0;i<20;i++){const x=rr(-3.4,3.4),l=rr(.6,1.9);tube(g,i%3?F:A,[V(x,.4,1.1),V(x+rr(-.3,.3),-.3,1.25),V(x+rr(-.5,.5),-.4-l*.5,rr(.4,1.2)),V(x+rr(-.8,.8),-.4-l,rr(.2,1))],rr(.06,.13),.012,22,8,.08)}
  for(let i=0;i<7;i++){const x=-2.6+i*.9;tube(g,F,[V(x,1.6,.4),V(x+.3,2.1+.2*(i%2),.5),V(x+.9,1.9,.7),V(x+1.2,1.3,1)],.15,.05,20,9,.1)}
  const eyes=[-1,1].map(s=>{const e=mesh(new THREE.SphereGeometry(.44,22,16),HM.gl(3),V(s*3.05,-.38,.95),g);ball(g,D,.56,V(s*3.05,-.32,.72),1,1,.8);const q=glow(g,'#ff2d8a',2.3,V(s*3.05,-.38,1.5),.45);e.userData.keep=q.userData.keep=true;return[e,q]});
  const c=mesh(new THREE.SphereGeometry(.5,22,16),HM.gl(3.4),V(0,-.55,.75),g),cq=glow(g,'#ff2d8a',3,V(0,-.55,1.4),.5);c.userData.keep=cq.userData.keep=true;for(let i=0;i<8;i++){const a=i/8*6.28;limb(g,HM.bone(),V(Math.cos(a)*.6,-.35,.7+Math.sin(a)*.45),V(Math.cos(a)*.5,-1,.7+Math.sin(a)*.4),.1,.008,.3)}
  const out=bake(g);const fans=[-1,1].map(s=>{const f=part('fan',p=>{for(let i=0;i<4;i++){const a=i*Math.PI/2;box(p,D,.86,.03,.2,V(Math.cos(a)*.45,0,Math.sin(a)*.45),0,.01,-a)}});f.position.set(s*4.7,.2,0);out.add(f);return f});opt.local=false;out.userData={eyes,core:c,coreGlow:cq,fans};return out}
export function makeBoss(){opt.local=true;const t=new THREE.Group(),b=boss(t,V(0,0),1);opt.local=false;const g=bake(b);g.userData=b.userData;return g}
