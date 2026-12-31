import {THREE,V,R,rr,mat,mesh,box,ball,limb,cyl,tube,ribbon,glow} from './kit.js';
export const HEROES={
 vega:{suit:'#2c3a4a',armor:'#c8502a',dark:'#171d26',skin:'#b87650',hair:'#1c1416',scarf:'#ff4a1c',lite:'#39e6ff',bulk:1},
 juno:{suit:'#26323f',armor:'#e4e6ea',dark:'#161a26',skin:'#d9a07a',hair:'#8a2f16',scarf:'#19b89a',lite:'#5dffb4',bulk:.86},
 rook:{suit:'#33404e',armor:'#1c78cc',dark:'#14191c',skin:'#7a4a32',hair:'#d8d2c4',scarf:'#ffc22e',lite:'#ffd23c',bulk:1.2}};
// poses in metres, x forward
export const POSES={
 run:{hip:[0,.98],neck:[.2,1.52],head:[.29,1.72],kF:[.43,.86],fF:[.42,.42],tF:.35,kB:[-.17,.55],fB:[-.62,.43],tB:-1.15,aim:.0,eF:[.36,1.12],eB:[.38,1.14]},
 stand:{hip:[0,.93],neck:[.03,1.5],head:[.09,1.71],kF:[.24,.52],fF:[.2,.1],tF:0,kB:[-.14,.5],fB:[-.34,.1],tB:0,aim:0,eF:[.2,1.12],eB:[.28,1.12]},
 up:{hip:[0,.93],neck:[-.03,1.5],head:[.02,1.72],kF:[.24,.52],fF:[.22,.1],tF:0,kB:[-.16,.5],fB:[-.36,.1],tB:0,aim:.75,eF:[.22,1.2],eB:[.3,1.28]},
 jump:{hip:[0,1],neck:[.22,1.48],head:[.33,1.66],kF:[.42,1.06],fF:[.24,.66],tF:-.5,kB:[.1,.62],fB:[-.36,.55],tB:-1.0,aim:-.5,eF:[.36,1.08],eB:[.4,1.12]}};
export function rifle(P,o,ang,c,flash=true,sc=1){const g=new THREE.Group();g.position.copy(o);g.rotation.z=ang;g.scale.setScalar(sc);P.add(g);
  const M=mat('#39424e',{metal:.75,rough:.38,grime:.5,scale:4,rim:.7}),D=mat('#12161c',{metal:.4,rough:.5,rim:.6}),A=mat(c.armor,{metal:.3,rough:.42,grime:.5,scale:4}),L=mat('#000',{glow:c.lite,gi:4});
  box(g,M,.52,.13,.09,V(.12,.03));box(g,A,.24,.07,.1,V(.1,.1),0,.02);box(g,D,.2,.1,.07,V(-.24,.01),.12);box(g,D,.07,.17,.06,V(-.06,-.1),.3);box(g,M,.1,.2,.065,V(.13,-.12),-.2);
  box(g,D,.3,.09,.08,V(.44,.03));cyl(g,M,V(.55,.035),V(.86,.035),.026);cyl(g,D,V(.8,.035),V(.92,.035),.045,.052);box(g,L,.26,.016,.096,V(.42,.075));box(g,L,.08,.05,.1,V(.02,.035),0,.01);box(g,D,.12,.045,.045,V(.08,.165));
  if(flash){const p=V(1.02,.035,0);const f=new THREE.MeshBasicMaterial({color:new THREE.Color(3,1.9,.6)});
    for(const[a,l]of[[0,.55],[.5,.3],[-.5,.3],[1.1,.16],[-1.1,.16]]){const q=limb(g,f,p,p.clone().add(V(Math.cos(a)*l,Math.sin(a)*l)),.05,.003,.5);q.castShadow=false}
    glow(g,'#ffb04a',1.2,p,.5);const li=new THREE.PointLight('#ffa040',6,5,1.8);li.position.set(1,.1,.4);g.add(li)}
  return g}
export function hero(P,at,pose='run',who='vega',o={}){const c=HEROES[who],k=c.bulk,g=new THREE.Group();g.position.copy(at);g.scale.set(o.flip?-1:1,1,1).multiplyScalar(o.s??1);g.rotation.y=o.ry??0;P.add(g);const p=POSES[pose],v=(a,z=0)=>V(a[0],a[1],z);
  const S=mat(c.suit,{rough:.8,grime:.45,scale:3,rim:1}),A=mat(c.armor,{rough:.36,metal:.35,grime:.55,scale:3,rim:1}),D=mat(c.dark,{rough:.6,metal:.2,grime:.4,scale:3,rim:1}),K=mat(c.skin,{rough:.55,grime:.15,rim:.8}),H=mat(c.hair,{rough:.7,rim:1}),L=mat('#000',{glow:c.lite,gi:4}),SC=mat(c.scarf,{rough:.8,dbl:1,grime:.25,glow:c.scarf,gi:.25,rim:.7});
  const hip=v(p.hip),nk=v(p.neck),hd=v(p.head),up=nk.clone().sub(hip).normalize(),fw=V(up.y,-up.x),ang=Math.atan2(up.y,up.x)-Math.PI/2,on=(f,u,z=0)=>hip.clone().addScaledVector(fw,f).addScaledVector(up,u).add(V(0,0,z));
  // legs
  for(const[kn,ft,t,z]of[[v(p.kF,.13),v(p.fF,.14),p.tF,.13],[v(p.kB,-.13),v(p.fB,-.14),p.tB,-.13]]){
    limb(g,S,hip.clone().add(V(0,-.03,z)),kn,.125*k,.085*k,.14);limb(g,S,kn,ft,.082*k,.055*k,.35);
    const sd=ft.clone().sub(kn),sa=Math.atan2(sd.y,sd.x)+Math.PI/2,mid=kn.clone().lerp(ft,.52),sf=V(Math.cos(sa),Math.sin(sa));
    limb(g,D,kn.clone().lerp(ft,.45),ft,.088*k,.072*k,.05);box(g,A,.07,.24,.13*k,mid.clone().addScaledVector(sf,.065*k),sa,.03);
    ball(g,A,.082*k,kn.clone().addScaledVector(sf,.035),.8,1.05,1);
    const fg=new THREE.Group();fg.position.copy(ft);fg.rotation.z=t;g.add(fg);box(fg,D,.29*k,.1,.125*k,V(.06,-.035),0,.045);box(fg,A,.1,.075,.13*k,V(.165*k,-.03),0,.035);box(fg,mat('#0b0d10'),.3*k,.035,.13*k,V(.06,-.085),0,.012);
    const th=hip.clone().add(V(0,0,z)).lerp(kn,.5);if(z>0){const ta=Math.atan2(kn.y-hip.y,kn.x-hip.x)+Math.PI/2;box(g,D,.13,.19,.06,th.clone().add(V(0,0,.11*k)),ta,.02);box(g,L,.05,.02,.065,th.clone().add(V(0,.05,.112*k)),ta,.005)}}
  // torso
  const tor=new THREE.Group();tor.position.copy(hip);tor.rotation.z=ang;g.add(tor);const tl=nk.distanceTo(hip);
  box(tor,D,.25*k,.17,.34*k,V(0,.0),0,.06);box(tor,mat('#5a4632',{rough:.8}),.28*k,.06,.36*k,V(0,.075),0,.02);for(const z of[-.1,.05,.17])box(tor,D,.07,.1,.09,V(.14*k,.05,z*k),0,.015);
  limb(tor,S,V(0,.1),V(.01,tl*.72),.14*k,.165*k,.05).scale.z*=1.25;
  box(tor,A,.27*k,.27,.42*k,V(.03,tl*.7),-.06,.085);box(tor,D,.29*k,.05,.3*k,V(.035,tl*.52),0,.02);box(tor,L,.02,.075,.075,V(.168*k,tl*.74,.09),0,.01);
  box(tor,D,.15,.34,.3*k,V(-.2*k,tl*.66),.05,.04);cyl(tor,A,V(-.25*k,tl*.48,.08),V(-.25*k,tl*.88,.08),.05);cyl(tor,A,V(-.25*k,tl*.48,-.08),V(-.25*k,tl*.88,-.08),.05);box(tor,L,.02,.12,.02,V(-.3*k,tl*.68,.08),0,.005);
  // head
  cyl(g,K,nk.clone().add(V(-.01,-.06)),hd,.062*k,.058*k);const h=new THREE.Group();h.position.copy(hd);h.rotation.z=(o.look??p.aim*.45)-.04;h.scale.setScalar(1.06);g.add(h);
  if(who==='vega'){ball(h,K,.105,V(.0,.02),1,1.14,.86);box(h,K,.1,.08,.12,V(.045,-.07),.12,.035);ball(h,K,.02,V(.112,-.005),1.1,1,.8);
    ball(h,H,.113,V(-.02,.052),1.04,1.02,.93);for(let i=0;i<17;i++){const a=i/16*2.3+.35,z=((i*7)%5-2)*.03;limb(h,H,V(Math.cos(a)*.08-.02,.05+Math.sin(a)*.08,z),V(Math.cos(a)*.13-.075-.02*(i%3),.06+Math.sin(a)*.15,z*1.3),.035,.004,.1)}
    box(h,D,.1,.055,.2,V(.065,.028),0,.02);box(h,L,.03,.032,.17,V(.106,.028),0,.012);ball(h,D,.032,V(-.01,.01,.088),1,1.2,.5)}
  else{ball(h,A,.135,V(-.005,.03),1.05,1.05,.95);box(h,D,.13,.1,.18,V(.075,-.055),0,.04);box(h,L,.03,.035,.19,V(.133,.025),0,.012);box(h,D,.24,.05,.05,V(-.03,.155),-.08,.02);box(h,A,.12,.06,.2,V(.07,.085),-.15,.025);ball(h,D,.055,V(-.03,.0,.115),1,1,.4)}
  // scarf
  const b=nk.clone();const tr=new THREE.Mesh(new THREE.TorusGeometry(.095*k,.05,12,24),SC);tr.position.copy(b).add(V(0,.015));tr.rotation.set(Math.PI/2,ang*.6,0);tr.castShadow=true;g.add(tr);
  const w=o.wind??1;ribbon(g,SC,[b.clone().add(V(-.07,0,.03)),b.clone().add(V(-.3,.08,.1)),b.clone().add(V(-.6*w,-.04+.1*w,.02)),b.clone().add(V(-.95*w,.12*w-.15,.1)),b.clone().add(V(-1.3*w,-.02,.02))],.11,.2);ribbon(g,SC,[b.clone().add(V(-.07,-.02,-.04)),b.clone().add(V(-.28,-.06,-.1)),b.clone().add(V(-.55*w,.0,-.12)),b.clone().add(V(-.85*w,-.16,-.05))],.1,.15);
  // arms + gun
  const gp=nk.clone().add(V(.25,-.27).applyAxisAngle(V(0,0,1),p.aim*.7)).add(V(0,0,.1)),dir=V(Math.cos(p.aim),Math.sin(p.aim)),gh=gp.clone().addScaledVector(dir,-.05).add(V(.02,-.09)),fh=gp.clone().addScaledVector(dir,.42).add(V(0,-.03,.0));
  rifle(g,gp,p.aim,c,o.flash!==false,1.12);
  const sh=nk.clone().addScaledVector(up,-.09);
  for(const[e,ha,z]of[[v(p.eF,.3*k),gh,.235*k],[gp.clone().addScaledVector(dir,.14).add(V(0,-.2,-.22)),fh,-.215*k]]){const s0=sh.clone().add(V(0,0,z));limb(g,z>0?K:S,s0,e,.075*k,.056*k,.2);limb(g,S,e,ha,.058*k,.042*k,.25);limb(g,A,e.clone().lerp(ha,.25),e.clone().lerp(ha,.75),.066*k,.055*k,.05);ball(g,D,.055*k,ha);ball(g,A,.105*k,s0.clone().add(V(0,.02,Math.sign(z)*.02)),1.05,.95,.95);ball(g,D,.052*k,e)}
  return g}
export const HM={arm:()=>mat('#3b3f4a',{metal:.55,rough:.45,grime:.8,scale:3,moss:'#3f1f55',rim:.9}),fl:()=>mat('#4a1f4e',{rough:.35,grime:.6,scale:4,rim:1}),gl:(i=3)=>mat('#200010',{glow:'#ff2d8a',gi:i}),bone:()=>mat('#c9b79a',{rough:.5,grime:.6,scale:3,rim:.8})};
export function husk(P,at,o={}){const g=new THREE.Group();g.position.copy(at);g.scale.set(o.flip===false?1:-1,1,1).multiplyScalar(o.s??1);P.add(g);const A=HM.arm(),F=HM.fl(),G=HM.gl(),D=mat('#15131b',{rough:.6,rim:.9});const r=o.run;
  const hip=V(0,.95),nk=V(.16,1.45),L=r?[[V(.38,.72,.13),V(.2,.3,.13)],[V(-.1,.5,-.13),V(-.55,.36,-.13)]]:[[V(.25,.55,.14),V(.18,.1,.14)],[V(-.12,.52,-.14),V(-.32,.1,-.14)]];
  if(!o.noLegs)L.forEach(([k,f],i)=>{limb(g,F,hip.clone().add(V(0,0,k.z)),k,.12,.07,.2);limb(g,A,k,f,.095,.06,.25);ball(g,A,.09,k);const t=box(g,D,.3,.1,.14,f.clone().add(V(.06,-.04)),r?(i?-1:.2):0,.04)});
  limb(g,F,hip,nk,.15,.2,.1);const c=box(g,A,.32,.36,.46,V(.1,1.28),-.3,.09);ball(g,G,.085,V(.26,1.28,.08));ball(g,G,.05,V(.24,1.1,.1));box(g,D,.3,.16,.34,hip,0,.05);
  // bulb head with petals
  limb(g,F,nk,V(.27,1.62),.08,.07);const h=V(.33,1.7);ball(g,G,.1,h);for(let i=0;i<7;i++){const a=i/7*6.28,d=V(-.35,Math.cos(a)*.8,Math.sin(a)*.8);limb(g,i%2?F:A,h.clone().addScaledVector(d,.1).add(V(-.05,0)),h.clone().addScaledVector(d,.17).add(V(.21,0)),.055,.006,.5)}
  for(let i=0;i<5;i++)tube(g,F,[V(0,1.4,rr(-.15,.15)),V(-.2,1.5+rr(-.1,.2),rr(-.2,.2)),V(-.45,1.45+rr(-.3,.3),rr(-.2,.2)),V(-.65,1.4+rr(-.4,.4),rr(-.2,.2))],.04,.004,24,8);
  const gp=V(.42,1.12,.12);box(g,D,.5,.13,.11,gp.clone().add(V(.08,0)),0,.03);cyl(g,A,gp.clone().add(V(.3,0)),gp.clone().add(V(.62,0)),.04,.05);ball(g,G,.055,gp.clone().add(V(.05,.08)));if(o.flash){glow(g,'#ff3d9a',1,gp.clone().add(V(.7,0)),.9)}
  for(const z of[.27,-.25]){const e=V(.16,1.05,z),s=V(.1,1.4,z);limb(g,F,s,e,.085,.06,.2);limb(g,A,e,gp.clone().add(V(z>0?-.05:.2,-.04)),.07,.05,.2);ball(g,A,.13,s,1.05,1,1);for(let i=0;i<2;i++)limb(g,HM.bone(),s.clone().add(V(-.02,.05,0)),s.clone().add(V(-.14-.1*i,.24-.1*i,z*.3)),.04,.003)}
  return g}
export function crawler(P,at,o={}){const g=new THREE.Group();g.position.copy(at);g.scale.set(-1,1,1).multiplyScalar(o.s??1);g.rotation.z=o.rz??0;P.add(g);const A=HM.arm(),F=HM.fl(),G=HM.gl(2.4);
  ball(g,F,.36,V(-.05,.55),1.25,.75,.9);for(let i=0;i<4;i++)ball(g,A,.36-.03*i,V(.12-.2*i,.63-.02*i),.55,.72,1.02);ball(g,G,.17,V(-.5,.58),1.1,1,1);ball(g,G,.1,V(-.62,.74));ball(g,A,.2,V(.45,.52),1.1,.85,1);for(const z of[-.1,.0,.1])ball(g,G,.038,V(.62,.58,z));for(const z of[-.09,.09])limb(g,HM.bone(),V(.58,.44,z),V(.82,.36,z*.4),.045,.004,.4);
  if(!o.noLegs)for(let i=0;i<3;i++)for(const s of[1,-1]){const x=.28-.3*i,a=V(x,.5,.25*s),k=V(x+.16-.22*i,.86-.08*(i%2),.5*s),f=V(x+.42-.42*i,0,.62*s);limb(g,F,a,k,.06,.045);limb(g,A,k,f,.06,.008,.25)}return g}
export function drone(P,at,o={}){const g=new THREE.Group();g.position.copy(at);g.scale.setScalar(o.s??1);g.rotation.z=.12;P.add(g);const A=HM.arm(),G=HM.gl(3.5),F=HM.fl();ball(g,A,.34,V(0,0),1.15,.8,1);ball(g,G,.17,V(-.28,-.03),.7,1,1);const t=new THREE.Mesh(new THREE.TorusGeometry(.42,.045,12,40),A);t.rotation.x=Math.PI/2-.15;g.add(t);box(g,A,.3,.05,.5,V(.12,.26),.1,.02);
  for(const z of[-.42,.42]){box(g,A,.34,.1,.16,V(.12,.1,z),.1,.04);const d=ball(g,mat('#223',{glow:'#ff7ab8',gi:.7}),.27,V(.12,.2,z),1,.04,1)}for(let i=0;i<5;i++)tube(g,F,[V(rr(-.15,.2),-.2,rr(-.15,.15)),V(rr(-.1,.3),-.5,rr(-.2,.2)),V(rr(0,.5),-.75-rr(0,.4),rr(-.2,.2))],.035,.004,20,7);return g}
export function podTurret(P,at,o={}){const g=new THREE.Group();g.position.copy(at);g.scale.setScalar(o.s??1);P.add(g);const A=HM.arm(),F=HM.fl(),G=HM.gl(3);for(let i=0;i<8;i++){const a=i/8*6.28;tube(g,F,[V(0,.2),V(Math.cos(a)*.35,.18,Math.sin(a)*.35),V(Math.cos(a)*.7,-.02,Math.sin(a)*.6)],.09,.02,16,8)}
  tube(g,F,[V(0,0),V(.08,.4),V(-.05,.75)],.18,.11,20,12);const h=V(-.08,.95),n=V(-1,.25,.12).normalize();ball(g,A,.27,h);for(let i=0;i<8;i++){const a=i/8*6.28,u=V(.25,Math.cos(a),0).normalize(),d=V(0,Math.cos(a),Math.sin(a));limb(g,i%2?A:F,h.clone().addScaledVector(d,.2),h.clone().addScaledVector(d,.33).addScaledVector(n,.34),.09,.008,.5)}ball(g,G,.15,h.clone().addScaledVector(n,.2));cyl(g,mat('#15131b'),h,h.clone().addScaledVector(n,.62),.08,.07);return g}
// colossus boss facing -x
export function boss(P,at,s=1){const g=new THREE.Group();g.position.copy(at);g.scale.setScalar(s);P.add(g);const A=mat('#4a4f5c',{metal:.6,rough:.42,grime:.9,scale:1.6,moss:'#4a2160',panel:1.1,rim:1.1}),A2=mat('#a8542c',{metal:.4,rough:.5,grime:.95,scale:1.6,moss:'#4a2160',rim:1}),F=mat('#5a2350',{rough:.3,grime:.7,scale:2,rim:1}),D=mat('#17141d',{rough:.5,metal:.4,rim:.8}),B=HM.bone(),G=HM.gl(3),GG=mat('#300018',{glow:'#ff2d8a',gi:4});
  // skull
  ball(g,A,1.7,V(.5,1.2),1.1,1,1.05);ball(g,F,1.45,V(.1,.4),1.1,.9,1);
  for(let i=0;i<5;i++)box(g,i%2?A2:A,.9,.34,2.5-.24*i,V(-.55+.55*i,2.45+.18*Math.sin(i),0),.5-.27*i,.12);
  box(g,A2,1.6,.4,2.3,V(-1.0,1.75),.28,.14);box(g,A,1.2,.5,1.9,V(-1.35,1.2),.12,.16);
  const sf=(x,y,e=0)=>{const u=(x-.5)/1.87,w=(y-1.2)/1.7;return V(x,y,1.785*Math.sqrt(Math.max(.02,1-u*u-w*w))+e)};
  for(const[x,y,r]of[[-.62,1.62,.3],[-.02,1.78,.23],[.45,1.86,.16]]){const p=sf(x,y);ball(g,D,r*1.45,p,1.15,.95,.6);const ey=ball(g,G,r,p.clone().add(V(-.04,0,r*.55)),1.1,.8,.7),gl=glow(g,'#ff2d8a',r*5,p.clone().add(V(0,0,.5)),.45);ey.userData.keep=gl.userData.keep=true;(g.userData.eyes??=[]).push([ey,gl])}
  box(g,A2,1.9,.3,.6,sf(-.1,2.12,-.05),.12,.1,0,.5);box(g,A,.95,.8,.3,sf(.75,1.0,.0),-.15,.12);box(g,A2,.8,.7,.3,sf(1.45,1.35,.02),-.35,.12,.5);box(g,A,.8,.6,.3,sf(.15,.75,-.02),.1,.12,-.2);
  for(const[x,y]of[[.45,1.25],[1.05,1.22],[.45,.75],[1.05,.72],[1.25,1.6],[1.65,1.2]])ball(g,D,.07,sf(x,y,.17));
  for(const[z,l]of[[1.1,1],[.2,1.15],[-.8,1]])tube(g,B,[V(-.1,2.55,z),V(-.5,3.3*l,z*1.15),V(-1.3,3.75*l,z*1.25),V(-2.2,3.65*l,z*1.2)],.3,.02,40,12,.05);
  cyl(g,D,V(.75,.35,1.5),V(-.55,-.8,1.25),.12);cyl(g,A,V(.75,.35,1.5),V(.2,-.13,1.42),.18);ball(g,A2,.3,V(.8,.35,1.45));
  // jaw
  box(g,A,2.3,.45,2,V(-.75,-.95),-.22,.18);box(g,A2,1.0,.55,2.1,V(-1.55,-.72),-.3,.18);box(g,D,.7,1.5,1.9,V(.45,-.2),0,.2);
  for(let i=0;i<7;i++){for(const z of[.85,.4,-.1]){const x=-1.75+i*.3;limb(g,B,V(x,.98+i*.015,z),V(x-.06,.98-.42-.16*(i%2),z),.1,.006,.2);limb(g,B,V(x-.05,-.48-i*.075,z),V(x-.09,-.48-i*.075+.38+.12*((i+1)%2),z),.1,.006,.2)}}
  // throat core
  ball(g,GG,.55,V(-.35,.12,.25));const core=glow(g,'#ff2d8a',3.2,V(-.6,.15,.6),.4);core.userData.keep=true;g.userData.core=core;const l=new THREE.PointLight('#ff7a2a',9*s,6*s,1.6);l.position.set(-1.2,.15,1.2);g.add(l);
  for(let i=0;i<6;i++){const a=i/6*6.28;tube(g,F,[V(.2,.12+Math.cos(a)*.85,.25+Math.sin(a)*.85),V(-.15,.12+Math.cos(a)*.7,.4+Math.sin(a)*.7),V(-.45,.12+Math.cos(a)*.42,.35+Math.sin(a)*.42)],.13,.05,16,8)}
  // mane of roots
  for(let i=0;i<24;i++){const a=rr(-1.0,1.9),z=rr(-1.2,1.2),L=rr(2,4.2),b=V(1+Math.cos(a)*1.0,1.0+Math.sin(a)*1.4,z);tube(g,i%4?F:A,[b,b.clone().add(V(Math.cos(a)*L*.35,Math.sin(a)*L*.35+.3,z*.2)),b.clone().add(V(Math.cos(a)*L*.7+.3,Math.sin(a)*L*.6+rr(-.3,.6),z*.4)),b.clone().add(V(Math.cos(a)*L+.8,Math.sin(a)*L*.7+rr(-1,.6),z*.5))],rr(.13,.28),.02,36,10,.08);if(i%4===0)ball(g,G,.13,b.clone().add(V(Math.cos(a)*L*.7+.3,Math.sin(a)*L*.6+.3,z*.4+.2)))}
  // claws
  for(const[z,x,y]of[[1.5,-2.3,-2.2],[-1.6,-1.9,-1.9]]){const sh=V(1.1,-.1,z*.8),el=V(-.4,-.2+(z>0?-.3:.7),z*1.25),wr=V(x+.35,y+1.0,z);limb(g,F,sh,el,.38,.3,.2);limb(g,A,el,wr,.36,.3,.25);ball(g,A2,.46,el);ball(g,A2,.72,sh,1,.95,.8);ball(g,A,.4,wr);for(let i=0;i<4;i++){const q=(i-1.5)*.3,k=wr.clone().add(V(-.55+.1*Math.abs(q),-.1,q*1.3)),e=k.clone().add(V(-.12,-.85,q*.3));limb(g,A,wr,k,.17,.14);limb(g,B,k,e,.15,.01,.25)}}
  return g}
