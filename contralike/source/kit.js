import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export {THREE};
let s=7; export const seed=v=>{s=v}; export const R=()=>{s=(s*16807)%2147483647;return s/2147483647}; export const rr=(a,b)=>a+(b-a)*R();
export const V=(x,y,z=0)=>new THREE.Vector3(x,y,z);
export const STYLE=new URLSearchParams(location.search).get('style')||'cine';
export const NOISE=`
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}`;
const ramp=new THREE.DataTexture(new Uint8Array([70,150,255]),3,1,THREE.RedFormat);ramp.minFilter=ramp.magFilter=THREE.NearestFilter;ramp.needsUpdate=true;
const cache={};export const opt={local:false};
export const env={rim:new THREE.Color('#ff9a5a'),rimDir:V(.75,.6,-.3).normalize()};
// o: rough metal glow(emissive colour) gi(intensity) grime moss(colour) panel rim scale
export function mat(color,o={}){
  const local=opt.local,k=color+JSON.stringify(o)+local; if(cache[k])return cache[k];
  const toon=STYLE==='comic', p={color,side:o.dbl?THREE.DoubleSide:THREE.FrontSide};
  if(o.glow){p.emissive=o.glow;p.emissiveIntensity=o.gi??2}
  let m; if(toon){m=new THREE.MeshToonMaterial({...p,gradientMap:ramp})} else m=new THREE.MeshStandardMaterial({...p,roughness:o.rough??.65,metalness:o.metal??0});
  const g=(o.grime??.5)*(toon?.35:1), sc=(o.scale??1).toFixed(2);
  m.onBeforeCompile=sh=>{
    sh.uniforms.uP={value:new THREE.Vector4(o.scale??1,g,o.rim??.5,o.panel||0)};sh.uniforms.uRim={value:env.rim};sh.uniforms.uRimD={value:env.rimDir};sh.uniforms.uMoss={value:new THREE.Color(o.moss||'#000')};
    sh.vertexShader='varying vec3 vWP;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      {vec4 q=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      q=instanceMatrix*q;
      #endif
      vWP=${local?'transformed':'(modelMatrix*q).xyz'};}`);
    sh.fragmentShader='varying vec3 vWP;uniform vec3 uRim,uRimD,uMoss;uniform vec4 uP;\n'+NOISE+'\n'+sh.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      {vec3 wn=inverseTransformDirection(normal,viewMatrix);vec3 wp=vWP*uP.x;
      float a=fbm(wp*1.7),b=fbm(wp*7.+3.),st=fbm(vec3(wp.x*9.,wp.y*.9,wp.z*9.));
      float gr=smoothstep(.35,.7,a*.6+b*.25+st*.25);
      diffuseColor.rgb*=mix(1.,.35+1.0*gr,uP.y);
      ${toon?'':`roughnessFactor=clamp(roughnessFactor+(b-.5)*.5*uP.y,.08,1.);
      vec3 bp=vec3(n3(wp*22.),n3(wp*22.+9.),n3(wp*22.+21.))-.5;normal=normalize(normal+bp*.35*uP.y);`}
      ${o.panel?`vec2 pc=abs(fract(wp.xy*uP.w+vec2(floor(wp.y*uP.w)*.5,0.))-.5);float pl=smoothstep(.485,.497,max(pc.x,pc.y));diffuseColor.rgb*=1.-.75*pl;`:''}
      ${o.moss?`float ms=smoothstep(.42,.6,wn.y*.55+a*.75-.18);diffuseColor.rgb=mix(diffuseColor.rgb,uMoss*(.5+1.1*b),ms);`:''}
      totalEmissiveRadiance*=.22+1.25*pow(clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.2);
      float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),${toon?'2.':'2.6'});float dd=clamp(dot(wn,uRimD)*.8+.35,0.,1.);
      float rim=fr*dd*uP.z;${toon?'rim=step(.28,rim)*.55;':''}
      totalEmissiveRadiance+=uRim*rim*1.6;}`);
  }; m.customProgramCacheKey=()=>STYLE+local+(o.moss?1:0)+(o.panel?1:0);
  return cache[k]=m;
}
export const mesh=(g,m,p,parent)=>{const o=new THREE.Mesh(g,m);if(p)o.position.copy(p);o.castShadow=o.receiveShadow=true;parent&&parent.add(o);return o};
export const box=(P,m,w,h,d,p,rz=0,r=.03,ry=0,rx=0)=>{const o=mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.1,h/2.1,d/2.1)),m,p,P);o.rotation.set(rx,ry,rz,'ZYX');return o};
export const ball=(P,m,r,p,sx=1,sy=1,sz=1)=>{const o=mesh(new THREE.SphereGeometry(r,22,16),m,p,P);o.scale.set(sx,sy,sz);return o};
const UP=V(0,1,0);
// tapered limb with muscle bulge
export function limb(P,m,a,b,r1,r2,bulge=.12){const d=b.clone().sub(a),L=d.length(),pts=[];
  pts.push(new THREE.Vector2(0,-r1));for(let i=0;i<=5;i++){const t=i/5*Math.PI/2;pts.push(new THREE.Vector2(Math.sin(t)*r1,-Math.cos(t)*r1))}
  for(let i=1;i<10;i++){const t=i/10;pts.push(new THREE.Vector2((r1+(r2-r1)*t)*(1+bulge*Math.sin(Math.PI*Math.pow(t,.7))),t*L))}
  for(let i=0;i<=5;i++){const t=i/5*Math.PI/2;pts.push(new THREE.Vector2(Math.cos(t)*r2,L+Math.sin(t)*r2))}
  const o=mesh(new THREE.LatheGeometry(pts,14),m,a,P);o.quaternion.setFromUnitVectors(UP,d.normalize());return o}
export const cyl=(P,m,a,b,r1,r2=r1,n=20)=>{const d=b.clone().sub(a),o=mesh(new THREE.CylinderGeometry(r2,r1,d.length(),n),m,a.clone().add(b).multiplyScalar(.5),P);o.quaternion.setFromUnitVectors(UP,d.normalize());return o};
export function tube(P,m,pts,r0,r1,seg=60,rad=12,knob=0){const c=new THREE.CatmullRomCurve3(pts),g=new THREE.TubeGeometry(c,seg,1,rad),p=g.attributes.position,q=V(0,0);
  for(let i=0;i<=seg;i++){const t=i/seg,ce=c.getPointAt(t),r=(r0+(r1-r0)*t)*(1+knob*Math.sin(i*1.9));for(let j=0;j<=rad;j++){const k=i*(rad+1)+j;q.fromBufferAttribute(p,k).sub(ce).multiplyScalar(r).add(ce);p.setXYZ(k,q.x,q.y,q.z)}}
  g.computeVertexNormals();return mesh(g,m,null,P)}
export function ribbon(P,m,pts,w0,w1,tw=.6){const c=new THREE.CatmullRomCurve3(pts),n=50,pos=[],ix=[];for(let i=0;i<=n;i++){const t=i/n,p=c.getPoint(t),w=w0+(w1-w0)*t,a=Math.sin(t*7)*tw;const u=V(0,Math.cos(a),Math.sin(a)+.35).normalize().multiplyScalar(w/2);pos.push(...p.clone().add(u).toArray(),...p.clone().sub(u).toArray());if(i<n){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();return mesh(g,m,null,P)}
// sprites
function ctex(fn,n=256){const c=document.createElement('canvas');c.width=c.height=n;fn(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
export const glowT=ctex((g,n)=>{const r=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.18,'rgba(255,255,255,.55)');r.addColorStop(.5,'rgba(255,255,255,.12)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,n,n)});
export const FX=[];
export function glow(P,col,size,p,op=1){const o=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:col,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op*(STYLE==='comic'?.6:1)}));o.scale.setScalar(size);o.position.copy(p);P.add(o);FX.push(o);return o}
export function shaderPlane(P,w,h,p,frag,u={},add=false){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:u,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;'+NOISE+frag});
  const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.copy(p);P.add(o);FX.push(o);return o}
const C=c=>({value:new THREE.Color(c)}),F=v=>({value:v});
export const mist=(P,w,h,p,c,op,sd=0)=>shaderPlane(P,w,h,p,`uniform vec3 c;uniform float o,s;void main(){float n=fbm(vec3(vUv.x*7.,vUv.y*3.,s));float e=smoothstep(0.,.35,vUv.y)*smoothstep(1.,.35,vUv.y);gl_FragColor=vec4(c,o*e*smoothstep(.25,.75,n+.12));}`,{c:C(c),o:F(op),s:F(sd)});
export function boom(P,p,size,sd=1){
  shaderPlane(P,size*1.7,size*1.7,p.clone().add(V(0,.2*size,-.25)),`uniform float s;void main(){vec2 q=vUv-.5;float r=length(q)*2.;float n=fbm(vec3(q*6.,s+5.));float a=smoothstep(.95,.35,r+(n-.5)*1.5);gl_FragColor=vec4(mix(vec3(.05,.035,.05),vec3(.32,.13,.09),n*n*1.6),a*.85);}`,{s:F(sd)});
  shaderPlane(P,size*1.25,size*1.25,p,`uniform float s;void main(){vec2 q=vUv-.5;float r=length(q)*2.;float n=fbm(vec3(q*7.,s));float v=1.15-r-(n-.5)*1.7;float a=smoothstep(.12,.32,v);vec3 c=mix(vec3(.75,.07,.02),vec3(1.7,.5,.06),smoothstep(.2,.55,v));c=mix(c,vec3(2.6,1.9,.9),smoothstep(.75,1.2,v));gl_FragColor=vec4(c,a);}`,{s:F(sd)});
  glow(P,'#ff7a2a',size*2.6,p.clone().add(V(0,0,.1)),.28);
  const sm=new THREE.MeshBasicMaterial({color:new THREE.Color(3.2,1.5,.4)});
  for(let i=0;i<26;i++){const a=rr(-.3,Math.PI+.3),d=size*rr(.45,1.15),l=size*rr(.04,.13),c=V(Math.cos(a),Math.sin(a),rr(-.2,.4)),o=cyl(P,sm,p.clone().addScaledVector(c,d),p.clone().addScaledVector(c,d+l),.012*size,.004*size,5);o.castShadow=false}
  const li=new THREE.PointLight('#ff7a30',22*size,size*7,1.8);li.position.copy(p).add(V(0,.2,1));P.add(li)}
export function bullet(P,p,dir,col,len=.42,r=.05){const d=dir.clone().normalize(),c=new THREE.Color(col).multiplyScalar(3.5).lerp(new THREE.Color(4,4,4),.35),m=new THREE.MeshBasicMaterial({color:c});
  const o=limb(P,m,p.clone().addScaledVector(d,-len/2),p.clone().addScaledVector(d,len/2),r*.35,r,0);o.castShadow=false;glow(P,col,len*2.6,p,.7);
  const t=limb(P,new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(1.4),transparent:true,opacity:.35}),p.clone().addScaledVector(d,-len*2.4),p.clone().addScaledVector(d,-len*.3),.004,r*.7,0);t.castShadow=false}
